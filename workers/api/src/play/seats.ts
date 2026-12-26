import { sha256Hex, timingSafeEqual } from "../crypto.js";
import { MAX_FRAME_BYTES, MESSAGES_PER_SECOND, PHRASE_GAP_MS, RECONNECT_GRACE_MS } from "../live/limits.js";
import { isSpent } from "./limits.js";
import { RoomBase, send, type Person } from "../rooms/base.js";

/* A room with seats (plans/games.md, section 7): what any room for
   several people needs and that belongs to no game. Seats and their
   tokens, the hello, a second socket taking the seat over, a person who
   drops and returns, away, the maker and who follows them, blocks, the
   set phrases, and the strikes for a socket that misbehaves.

   GameRoom (room.ts) is built on it. What it does as the race room does is
   in rooms/base.ts, which both stand on; the rest follows the race room's
   rules (live/room.ts, B8 to B13) and its limits. Hibernation API throughout: a room that waits costs
   nothing. A seat is one account, or one guest's token. */

/* A socket's own memory, kept through hibernation, so kept small. n is -1
   until the hello is answered. */
export type Att = Person & { n: number; left: number; at: number; bad: number; phr: number };
export type Seat = {
  n: number; key: string; user: string; handle: string; pic: string | null; rank: number | null; guest: number;
  token_hash: string; ready: number; away: number; pace: number; gone_at: number | null;
};
type Hello = { seat: string | null; pace: number };
/* Messages may come in a burst, as they do when a connection that stalled
   lets go, but on the whole no faster than the races allow. */
const BURST = MESSAGES_PER_SECOND * 3;

/* The room could not write down what it must keep. */
export class NotKept extends Error {}

export abstract class SeatRoom extends RoomBase<Att> {
  /* ---- what each room says for itself ---- */
  protected abstract seatCap(): number;
  protected abstract tokenName(key: string): string;
  protected abstract parse(raw: string, max: number): { ok: boolean; why?: string; msg?: unknown };
  /* A seat was taken, or its person came back or went. */
  protected abstract onSeat(n: number, what: "new" | "back" | "gone" | "left"): Promise<void> | void;
  protected abstract on(ws: WebSocket, att: Att, msg: Record<string, unknown> & { t: string }): Promise<void> | void;
  protected abstract tellAll(): Promise<void>;
  protected abstract phrases(): number;
  /* A message came. False when the room has closed instead of hearing it. */
  protected abstract tally(): Promise<boolean>;

  /* ---- storage ---- */
  /* A write that is refused ends the room (`ended`): one that went on
     without it would lose its next alarm and stand still. */
  protected override run(query: string, ...binds: unknown[]) {
    try { super.run(query, ...binds); } catch (e) { throw new NotKept(String((e as Error)?.message ?? e)); }
  }
  /* Told in words to everyone here, and closed. What it stored goes if it
     can; if not, the room is over all the same. */
  protected abstract forget(): void;
  protected async ended(e: unknown) {
    if (!(e instanceof NotKept) && !isSpent(e)) throw e;
    console.error("[guerillatype-api] play: the room could not go on", e);
    for (const ws of this.ctx.getWebSockets()) this.err(ws, isSpent(e) ? "spent" : "broke", 4429);
    this.forget();
    try { await this.ctx.storage.deleteAlarm(); await this.ctx.storage.deleteAll(); } catch { /* left behind */ }
  }
  /* Made when a room is made, never by a stranger's guess at a code. */
  protected makeTables() {
    this.run(`CREATE TABLE IF NOT EXISTS kv (k TEXT PRIMARY KEY, v TEXT NOT NULL)`);
    this.run(`CREATE TABLE IF NOT EXISTS seat (
      n INTEGER PRIMARY KEY, key TEXT NOT NULL UNIQUE, user TEXT NOT NULL, handle TEXT NOT NULL, pic TEXT, rank INTEGER,
      guest INTEGER NOT NULL, token_hash TEXT NOT NULL, ready INTEGER NOT NULL DEFAULT 0, away INTEGER NOT NULL DEFAULT 0,
      pace INTEGER NOT NULL DEFAULT 40, gone_at INTEGER)`);
  }
  protected put(k: string, v: unknown) { this.run(`INSERT INTO kv (k, v) VALUES (?, ?) ON CONFLICT (k) DO UPDATE SET v = excluded.v`, k, JSON.stringify(v)); }
  protected read<T>(k: string): T | null {
    if (!this.rows(`SELECT 1 FROM sqlite_master WHERE name = 'kv'`).length) return null;
    const r = this.rows<{ v: string }>(`SELECT v FROM kv WHERE k = ?`, k)[0];
    return r ? (JSON.parse(r.v) as T) : null;
  }

  /* ---- seats and sockets ---- */
  protected seats(): Seat[] { return this.rows<Seat>(`SELECT * FROM seat ORDER BY n`); }
  protected seat(n: number): Seat | undefined { return this.rows<Seat>(`SELECT * FROM seat WHERE n = ?`, n)[0]; }
  protected toAll(data: unknown, except?: WebSocket) { for (const s of this.socks()) if (s.ws !== except && s.att.n >= 0) send(s.ws, data); }
  protected to(ws: WebSocket, data: unknown) { send(ws, data); }
  protected token(key: string): Promise<string> { return this.sign(this.tokenName(key)); }

  protected freeSeat(): number {
    const taken = new Set(this.seats().map((s) => s.n));
    for (let n = 0; n < this.seatCap(); n++) if (!taken.has(n)) return n;
    return -1;
  }
  protected clearSeat(n: number) { this.run(`DELETE FROM seat WHERE n = ?`, n); }

  /* Is there a block, either way, between this person and anyone seated? */
  protected async blocked(user: string, users = this.seats().map((s) => s.user)): Promise<boolean> {
    const others = [...new Set(users.filter((u) => u && u !== user))];
    if (!user || !others.length) return false;
    const list = others.map((_, i) => `?${i + 2}`).join(", ");
    const r = await this.env.DB.prepare(`SELECT 1 FROM blocks WHERE (user_id = ?1 AND blocked_id IN (${list})) OR (blocked_id = ?1 AND user_id IN (${list})) LIMIT 1`)
      .bind(user, ...others).first();
    return !!r;
  }

  /* ---- the maker ---- */
  protected abstract makerKey(): string;
  protected abstract setMaker(key: string): void;
  /* The room passes to the lowest seat that is here. */
  protected passMaker(except?: WebSocket): boolean {
    const next = this.seats().find((s) => s.key !== this.makerKey() && this.isHere(s.n, except));
    if (next) this.setMaker(next.key);
    return !!next;
  }
  /* Between rounds, a seat whose person has been gone past the grace is
     freed the next time anyone asks: no timer runs for it. */
  protected sweepGone() {
    const limit = this.now() - RECONNECT_GRACE_MS;
    for (const s of this.seats()) {
      if (s.gone_at == null || s.gone_at >= limit || this.isHere(s.n)) continue;
      if (s.key === this.makerKey() && !this.passMaker()) continue;
      this.clearSeat(s.n);
    }
  }

  /* ---- the socket ---- */
  protected attOf(who: Person, header: (name: string) => string): Att {
    if (who.key && this.isOpen()) this.keepLook(who.key, header("X-Live-Worn"), header("X-Live-Flag"), header("X-Live-Body"));
    return { n: -1, ...who, left: BURST, at: this.now(), bad: 0, phr: 0 };
  }

  /* ---- how a seat's person looks ---- */
  /* What a person's picture wears, their flag, and their body
     (social/worn.ts, social/body.ts), as the Worker read them when this
     person came in. Kept in a table of its own by the person's key, not in
     the socket's memory, which is small, and not in the seat's row, which a
     page reads strictly. Made when first written, in a room that is open,
     so a room from before it gains it. A person who shows nothing has no
     row. */
  private keepLook(key: string, worn: string, flag: string, body: string) {
    const w = /^[a-z0-9,-]{1,600}$/.test(worn) ? worn : "", f = /^[a-z]{2}$/.test(flag) ? flag : "", b = /^b[1-9]:[a-z0-9:-]{5,61}$/.test(body) ? body : "";
    try {
      this.run(`CREATE TABLE IF NOT EXISTS look (key TEXT PRIMARY KEY, worn TEXT NOT NULL, flag TEXT NOT NULL, body TEXT NOT NULL)`);
      if (w || f || b) this.run(`INSERT INTO look (key, worn, flag, body) VALUES (?, ?, ?, ?) ON CONFLICT (key) DO UPDATE SET worn = excluded.worn, flag = excluded.flag, body = excluded.body`, key, w, f, b);
      else this.run(`DELETE FROM look WHERE key = ?`, key);
    } catch { /* the seat shows its picture without them */ }
  }
  /* The looks of these seats, as one message's list: a row for each seat
     that has one. A page from before this message drops it whole, since it
     does not know its name, and reads the room as it did. */
  protected looks(seats: Seat[]): Record<string, unknown>[] {
    let rows: { key: string; worn: string; flag: string; body: string }[] = [];
    try { rows = this.rows(`SELECT key, worn, flag, body FROM look`); } catch { return []; }
    const by = new Map(rows.map((r) => [r.key, r]));
    const out: Record<string, unknown>[] = [];
    for (const s of seats) {
      const l = by.get(s.key);
      if (l) out.push({ handle: s.handle, pic: s.pic, ...(l.worn && s.pic ? { worn: l.worn.split(",") } : {}), ...(l.flag ? { flagCc: l.flag } : {}), ...(l.body ? { body: l.body } : {}) });
    }
    return out;
  }

  async webSocketMessage(ws: WebSocket, raw: string | ArrayBuffer): Promise<void> {
    try { if (await this.tally()) await this.heard(ws, raw); } catch (e) { await this.ended(e); }
  }
  private async heard(ws: WebSocket, raw: string | ArrayBuffer): Promise<void> {
    const att = ws.deserializeAttachment() as Att | null;
    if (!att) { try { ws.close(4400, "bad"); } catch { /* gone */ } return; }
    const now = this.now();
    att.left = Math.min(BURST, att.left + ((now - att.at) / 1000) * MESSAGES_PER_SECOND) - 1;
    att.at = now;
    if (att.left < 0) { att.left = 0; this.strike(ws, att, "rate"); return; }
    if (typeof raw !== "string") { this.strike(ws, att, "bad_message"); return; }
    const parsed = this.parse(raw, MAX_FRAME_BYTES);
    if (!parsed.ok && parsed.why === "too_big") { this.err(ws, "too_big", 4413); return; }
    const msg = parsed.msg as Record<string, unknown> & { t: string };
    if (!parsed.ok || (att.n < 0) !== (msg.t === "hello")) { this.strike(ws, att, "bad_message"); return; }
    ws.serializeAttachment(att);
    if (!this.isOpen()) { this.err(ws, "not_open", 4404); return; }
    switch (msg.t) {
      case "hello": return this.hello(ws, att, msg as unknown as Hello);
      case "sync": send(ws, { t: "sync", c: msg.c, s: now }); return;
      case "away": this.run(`UPDATE seat SET away = ? WHERE n = ?`, msg.on ? 1 : 0, att.n); return this.tellAll();
      case "say": return this.say(ws, att, msg.k as number);
      case "leave": return this.leave(ws, att);
      default: return this.on(ws, att, msg);
    }
  }

  private async hello(ws: WebSocket, att: Att, m: Hello) {
    await this.alone(async () => {
      const mine = this.rows<Seat>(`SELECT * FROM seat WHERE key = ?`, att.key)[0];
      if (mine) {
        if (m.seat && !timingSafeEqual(await sha256Hex(m.seat), mine.token_hash)) { this.err(ws, "bad_message", 4400); return; }
        for (const x of this.socks()) if (x.ws !== ws && x.att.n === mine.n) {
          /* It goes without a word to the rest: its person is still here. */
          x.att.n = -1; x.ws.serializeAttachment(x.att);
          this.err(x.ws, "taken_over", 4409);
        }
        att.n = mine.n;
        ws.serializeAttachment(att);
        this.run(`UPDATE seat SET gone_at = NULL, away = 0 WHERE n = ?`, mine.n);
        await this.onSeat(mine.n, "back");
        return;
      }
      /* A block holds in both directions, with anyone in the room, and the
         answer is the one a room that has closed gives. */
      if (await this.blocked(att.user)) { this.err(ws, "not_open", 4404); return; }
      const n = this.freeSeat();
      if (n < 0) { this.err(ws, "full", 4403); return; }
      this.run(`INSERT INTO seat (n, key, user, handle, pic, rank, guest, token_hash, pace) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        n, att.key, att.user, att.handle, att.pic, att.rank, att.guest ? 1 : 0, await sha256Hex(await this.token(att.key)), m.pace);
      att.n = n;
      ws.serializeAttachment(att);
      await this.onSeat(n, "new");
    });
  }

  /* One at a time. What goes wrong inside is thrown outside it, since the
     platform forgets a room whose turn fails. */
  protected async alone(fn: () => Promise<void>) {
    let wrong: unknown = null;
    await this.ctx.blockConcurrencyWhile(async () => { try { await fn(); } catch (e) { wrong = e ?? new Error("unknown"); } });
    if (wrong) throw wrong;
  }

  private say(ws: WebSocket, att: Att, k: number) {
    const now = this.now();
    if (k >= this.phrases()) { this.err(ws, "bad_message"); return; }
    if (now - att.phr < PHRASE_GAP_MS) { this.err(ws, "rate"); return; }
    att.phr = now;
    ws.serializeAttachment(att);
    this.toAll({ t: "say", n: att.n, k }, ws);
  }

  private async leave(ws: WebSocket, att: Att) {
    const n = att.n, s = this.seat(n);
    att.n = -1;
    ws.serializeAttachment(att);
    try { ws.close(1000, "left"); } catch { /* gone */ }
    if (!s) return;
    if (s.key === this.makerKey()) this.passMaker(ws);
    this.clearSeat(n);
    await this.onSeat(n, "left");
  }

  async webSocketClose(ws: WebSocket, code: number): Promise<void> {
    try { await this.wentAway(ws, code); } catch (e) { await this.ended(e); }
  }
  private async wentAway(ws: WebSocket, code: number): Promise<void> {
    try { ws.close(code === 1005 || code === 1006 ? 1000 : code, "closed"); } catch { /* already closed */ }
    const att = ws.deserializeAttachment() as Att | null;
    if (!att || att.n < 0 || !this.isOpen() || this.isHere(att.n, ws)) return;
    const n = att.n;
    att.n = -1;
    ws.serializeAttachment(att);
    this.run(`UPDATE seat SET gone_at = ? WHERE n = ?`, this.now(), n);
    await this.onSeat(n, "gone");
  }

  /* The room is over: every socket is told why, and all it kept goes. */
  protected async close(code: string) {
    for (const ws of this.ctx.getWebSockets()) this.err(ws, code, 1000);
    await this.ctx.storage.deleteAlarm();
    await this.ctx.storage.deleteAll();
  }
}
