import { nowIso, sha256Hex, timingSafeEqual } from "../crypto.js";
import { RoomBase, send, type Person } from "../rooms/base.js";
import type { Env } from "../env.js";
import { rankedText } from "../../../../src/assets/js/engine/ranked.js";
import { judgeOf } from "../judge.js";
import { PHRASES } from "../../../../src/assets/js/social/phrases.js";
import { parseClient } from "../../../../src/assets/js/live/messages.js";
import { recordResult } from "../social/duel-record.js";
import { placeRows } from "../../../../src/assets/js/engine/places.js";
import {
  AUTO_GROUP_MS, CLEAR_AFTER_MS, COUNTDOWN_MS, IDLE_MS, LOBBY_ALONE_MS, NOW_ARRIVE_MS, NOW_COUNTDOWN_MS, NOW_EMPTY_MS, MAX_FRAME_BYTES, MESSAGES_PER_SECOND, PHRASE_GAP_MS,
  RECONNECT_GRACE_MS, RUN_GRACE_MS, TIME_ALLOWANCE_MS, WATCHERS, raceClockMs, seatsFor,
} from "./limits.js";

/* engine/places.js has no types of its own. */
type Placeable = { wpm: number; ms: number; counted: boolean; rec?: boolean };
const placed = placeRows as <T extends Placeable>(rows: T[]) => (T & { place: number })[];

/* One live race's room (plans/duels-and-live-races.md, B13): a RaceRoom
   for each race, named by the duel's code, so "Race again" keeps it.

   It follows the chat's pattern (chat/room.ts): the Worker lets a socket
   in (routes.ts) and passes the person's number, codename, picture and
   rank in headers the browser cannot set; the object uses the Hibernation
   API, so a room that is waiting costs nothing. It holds sockets (seats
   and watchers), the seats, the state and the results in its own SQLite,
   and positions in memory only (B14, B15: positions are never written).

   What the room never does:
   - Decide a result. A result is the replay's (B8): the Worker replays a
     log (checkedRun) and tells the room by one call (submit). The
     positions that come over a socket move cursors and decide nothing.
   - Run a timer. The countdown is a time in the start message and the
     state is worked out from the clock when a message comes (B5, B7). The
     one alarm is the next moment the room must act on its own: close a
     lobby nobody finished (B11), end a race whose clock ran out plus the
     30 seconds a run may take to arrive (B6), clear the room 10 minutes
     after the end (B14).

   A seat is one account (B8): a second socket for the same person takes
   the seat over and the first becomes a watcher. */

type Role = "pending" | "seat" | "watch";
/* What a socket remembers across hibernation, kept small. */
type Att = {
  role: Role; n: number;
  /* What the picture wears, ids joined by commas, and its country flag. */
  worn?: string; flag?: string;
  /* The person's body, one short value (social/body.ts). */
  body?: string;
  w: number; c: number; bad: number; phr: number;
} & Person;
type Phase = "lobby" | "countdown" | "racing" | "finished";
type Race = {
  code: string; kind: "duel" | "group"; cap: number; board: string; maker: string;
  state: "lobby" | "countdown" | "finished"; seed: number; at: number; clock: number; chars: number;
  round: number; raceId: string; madeAt: number; endedAt: number;
  /* L5: Open to watch (B4). `watch` is the maker's switch, on to begin
     with; `lock` is the maker's Let others watch my races, off in Settings,
     which keeps the switch from being turned on in this room. A room made
     before L5 has neither, and reads as open. */
  watch?: boolean; lock?: boolean;
  /* Race now (release 540, now.ts): the text is fixed when the room is
     made, so the recordings are on it, and the room starts by itself at
     `startsAt` with every seat that is here. */
  fixed?: number; startsAt?: number;
  /* Wait longer (release 552): the latest the start may be put off to,
     set at the first press. */
  waitMax?: number;
  /* It starts at its hour whoever asks: the daily race (daily-race.ts). */
  onHour?: boolean;
  /* A group that starts by itself (release 983): when its countdown will
     be called, on the room's clock, or 0 for none; and whether its maker
     holds it, so that only Start begins it. */
  autoAt?: number; hold?: boolean;
};
const canWatch = (r: Race) => r.watch !== false;
type Seat = {
  n: number; key: string; user: string; handle: string; pic: string | null; rank: number | null; guest: number;
  worn?: string | null; flag?: string | null; body?: string | null;
  token_hash: string; ready: number; away: number; racer: number; state: string; again: number;
  first_at: number | null; last_at: number | null; gone_at: number | null; wpm: number | null; acc: number | null; ms: number | null;
};
const SEAT = `SELECT s.*, l.worn AS worn, l.flag AS flag, c.body AS body FROM seat s LEFT JOIN look l ON l.n = s.n LEFT JOIN coat c ON c.n = s.n`;
export type SeatView = { n: number; handle: string; pic: string | null; rank: number | null; guest: boolean; ready: boolean; here: boolean; away: boolean };
export type Joined = { code: string; kind: "duel" | "group"; cap: number; board: string; maker: string; watch?: boolean; now?: { seed: number; startsAt: number; onHour?: boolean } };

const DONE_STATES = ["counted", "not counted", "did not finish"];

/* The positions of a round a room keeps for a late watcher. */
const HIST = 600;

export class RaceRoom extends RoomBase<Att> {
  private raceCache: Race | null | undefined;
  /* Positions are in memory only; a room that slept has forgotten them,
     and the next ones come within half a second. */
  private pos = new Map<number, { i: number; ms: number; e: number }>();
  private lastP = new Map<number, number>();
  /* Every position a racer sent this round, in order, in memory only (the
     open track, open-track.ts): a person who comes to watch a race under
     way is sent them all, so their page can draw the racer where they
     were at any moment of their run, not only where they are now. At two
     a second, HIST of them is five minutes; a room that slept has none,
     and the watcher then gets the last position alone, as before. */
  private hist = new Map<number, { i: number; ms: number; e: number }[]>();
  /* When this object woke: a last key it has forgotten is counted from here,
     so a room that slept never moves a racer for a pause it did not see. */
  private born = Date.now();

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    ctx.blockConcurrencyWhile(async () => this.makeTables());
  }

  /* B14's tables. Made again after the room is cleared, since clearing a
     SQLite-backed object drops them. */
  private makeTables() {
    const sql = this.ctx.storage.sql;
    sql.exec(`CREATE TABLE IF NOT EXISTS race (k TEXT PRIMARY KEY, v TEXT NOT NULL)`);
    sql.exec(`CREATE TABLE IF NOT EXISTS seat (
      n INTEGER PRIMARY KEY, key TEXT NOT NULL UNIQUE, user TEXT NOT NULL, handle TEXT NOT NULL, pic TEXT, rank INTEGER,
      guest INTEGER NOT NULL, token_hash TEXT NOT NULL, ready INTEGER NOT NULL DEFAULT 0, away INTEGER NOT NULL DEFAULT 0,
      racer INTEGER NOT NULL DEFAULT 0, state TEXT NOT NULL DEFAULT 'lobby', again INTEGER NOT NULL DEFAULT 0,
      first_at INTEGER, last_at INTEGER, gone_at INTEGER, wpm REAL, acc REAL, ms INTEGER)`);
    /* What each seat's picture wears, and its flag: a table beside the
       seats, so a room made before it needs no change to its own. */
    sql.exec(`CREATE TABLE IF NOT EXISTS look (n INTEGER PRIMARY KEY, worn TEXT, flag TEXT)`);
    /* And its body, the coat and the rest of a person's own character
       (social/body.ts), in a table of its own for the same reason. */
    sql.exec(`CREATE TABLE IF NOT EXISTS coat (n INTEGER PRIMARY KEY, body TEXT)`);
    sql.exec(`CREATE TABLE IF NOT EXISTS mute (listener TEXT NOT NULL, n INTEGER NOT NULL, PRIMARY KEY (listener, n))`);
    sql.exec(`CREATE TABLE IF NOT EXISTS hide (a INTEGER NOT NULL, b INTEGER NOT NULL, PRIMARY KEY (a, b))`);
  }

  /* ----------------------------------------------------------- storage */

  private race(): Race | null {
    if (this.raceCache !== undefined) return this.raceCache;
    const kv = this.rows<{ k: string; v: string }>(`SELECT k, v FROM race`);
    this.raceCache = kv.length ? (Object.fromEntries(kv.map((r) => [r.k, JSON.parse(r.v)])) as Race) : null;
    return this.raceCache;
  }
  private setRace(patch: Partial<Race>) {
    for (const [k, v] of Object.entries(patch)) this.run(`INSERT INTO race (k, v) VALUES (?, ?) ON CONFLICT (k) DO UPDATE SET v = excluded.v`, k, JSON.stringify(v));
    this.raceCache = undefined;
  }

  private phase(r: Race): Phase {
    if (r.state === "countdown") return this.now() >= r.at ? "racing" : "countdown";
    return r.state;
  }
  private seats(): Seat[] { return this.rows<Seat>(`${SEAT} ORDER BY s.n`); }
  private seatByKey(key: string): Seat | undefined { return this.rows<Seat>(`${SEAT} WHERE s.key = ?`, key)[0]; }
  private seatByN(n: number): Seat | undefined { return this.rows<Seat>(`${SEAT} WHERE s.n = ?`, n)[0]; }

  /* ------------------------------------------------------------ sockets */

  private watching(except?: WebSocket): number {
    return this.socks().filter((s) => s.ws !== except && s.att.role === "watch").length;
  }
  private hidden(a: number, b: number): boolean {
    return this.rows(`SELECT 1 AS x FROM hide WHERE (a = ? AND b = ?) OR (a = ? AND b = ?)`, a, b, b, a).length > 0;
  }

  /* What these seats' pictures wear, and their flags: a message of its
     own, sent just before the room or the arrival it is about. A seat's
     row keeps its shape, since a page drops a message with a field it does
     not know, and a page from before this one drops only this message. */
  private look(seats: Seat[]): Record<string, unknown>[] {
    const row = (s: Seat) => ({ handle: s.handle, pic: s.pic, ...(s.worn ? { worn: s.worn.split(",") } : {}), ...(s.flag ? { flagCc: s.flag } : {}) });
    const out: Record<string, unknown>[] = [];
    const first = seats.filter((s) => s.worn || s.flag).map(row);
    if (first.length) out.push({ t: "look", list: first });
    /* A person's body, in a second message of the same kind: a page from
       before it drops a message with a field it does not know, and so
       keeps the first, with what is worn and the flag, as it had them. A
       page that knows it reads the whole look from this one: a person is
       drawn in a room as they are everywhere (the fault of December 26,
       2026: a room showed plain heads, and a page that had learned a
       person's coat elsewhere forgot it on the room's word). */
    const second = seats.filter((s) => s.body).map((s) => ({ ...row(s), body: s.body }));
    if (second.length) out.push({ t: "look", list: second });
    return out;
  }

  /* To every socket but `except`, leaving out a seat that the viewer's seat
     is hidden from (B13: no row, no cursor, no phrase). */
  private fanout(data: unknown, about: number | null, except?: WebSocket, only?: (att: Att) => boolean) {
    for (const s of this.socks()) {
      if (s.ws === except || s.att.role === "pending") continue;
      if (only && !only(s.att)) continue;
      if (about !== null && s.att.role === "seat" && s.att.n !== about && this.hidden(s.att.n, about)) continue;
      send(s.ws, data);
    }
  }

  private view(s: Seat, except?: WebSocket): SeatView {
    return { n: s.n, handle: s.handle, pic: s.pic, rank: s.rank, guest: !!s.guest, ready: !!s.ready, here: this.isHere(s.n, except), away: !!s.away };
  }

  private async tokenFor(r: Race, key: string): Promise<string> {
    return this.sign(`live-seat:${r.code}:${key}`);
  }

  /* The whole state, as a viewer may see it (B12 `room`). */
  private async roomFor(att: Att): Promise<Record<string, unknown>> {
    const r = this.race()!;
    const me = att.role === "seat" ? att.n : -1;
    const seats = this.seats().filter((s) => me < 0 || s.n === me || !this.hidden(me, s.n)).map((s) => this.view(s));
    const maker = r.kind === "group" ? this.seatByKey(r.maker)?.n : undefined;
    /* A race already under way sends what a late arrival needs to draw it:
       the seed (the board is above) and the start time on the room's clock.
       The text itself is never sent. */
    const under = r.state === "countdown";
    return {
      t: "room", kind: r.kind, state: this.phase(r), board: r.board, watching: this.watching(), watch: canWatch(r),
      ...(under ? { seed: r.seed, at: r.at } : {}),
      ...(maker !== undefined ? { maker } : {}),
      ...(typeof r.startsAt === "number" && r.state === "lobby" && r.round === 0 ? { startsAt: r.startsAt } : {}),
      you: att.role === "seat" ? { n: att.n, token: await this.tokenFor(r, att.key) } : null,
      seats,
    };
  }

  private async sendRoom(ws: WebSocket, att: Att) {
    const me = att.role === "seat" ? att.n : -1;
    for (const look of this.look(this.seats().filter((s) => me < 0 || s.n === me || !this.hidden(me, s.n)))) send(ws, look);
    send(ws, await this.roomFor(att));
    const r = this.race();
    /* A return mid-race: the positions the room last heard. */
    if (r && this.phase(r) === "racing") {
      for (const [n, p] of this.pos) {
        if (att.role === "seat" && n !== att.n && this.hidden(att.n, n)) continue;
        /* A watcher gets the round so far, each as the position message
           it was; the last of them is where the racer is. */
        const past = att.role === "watch" ? this.hist.get(n) : undefined;
        if (past && past.length) { for (const q of past) send(ws, { t: "p", n, ...q }); if (past[past.length - 1]!.ms === p.ms) continue; }
        send(ws, { t: "p", n, ...p });
      }
    }
    /* A watcher who arrives after the finish sees the results. */
    if (r && att.role === "watch" && r.state === "finished" && r.round > 0) send(ws, { t: "result", list: this.resultList() });
  }

  /* The count of watchers, to the sockets that may see it: everyone while
     no race is under way; during one, the watchers and the seats that sit
     the round out, and no racer, whose screen holds nothing but the race
     (B3). */
  private told = -1;
  private announceWatching(except?: WebSocket, closing = false, force = false) {
    const r = this.race();
    if (!r) return;
    /* A watcher who leaves is counted once, whether it said so or just went. */
    const n = closing ? this.watching(except) : this.watching();
    if (!force && n === this.told) return;
    this.told = n;
    const under = this.phase(r) === "countdown" || this.phase(r) === "racing";
    const racers = new Set(under ? this.seats().filter((s) => s.racer).map((s) => s.n) : []);
    this.fanout({ t: "watching", count: n }, null, except, (a) => a.role === "watch" || (a.role === "seat" && !racers.has(a.n)));
  }

  /* ----------------------------------------------- calls from the Worker */

  /* Make the room for a duel's code. Once: asking again for the same
     code answers that it is already there. */
  async open(init: Joined): Promise<{ ok: boolean; made: boolean }> {
    if (this.race()) return { ok: this.race()!.maker === init.maker, made: false };
    const lim = seatsFor(init.kind);
    const cap = Math.min(lim.max, Math.max(lim.min, Math.floor(init.cap)));
    const now = this.now();
    this.setRace({
      code: init.code, kind: init.kind, cap, board: init.board, maker: init.maker, state: "lobby",
      seed: 0, at: 0, clock: 0, chars: 0, round: 0, raceId: "", madeAt: now, endedAt: 0,
      watch: init.watch !== false, lock: init.watch === false,
      ...(init.now ? { fixed: init.now.seed, startsAt: init.now.startsAt, ...(init.now.onHour ? { onHour: true } : {}) } : {}),
    });
    await this.ctx.storage.setAlarm(init.now ? init.now.startsAt : now + LOBBY_ALONE_MS);
    return { ok: true, made: true };
  }

  /* The public facts for the page (GET /live/race/<code>). */
  /* Wait longer (release 552): a person seated and here in a Race now
     lobby puts the start off by `step` ms, never past `max` ms after the
     start first set. Everyone in the room is told the new start. The daily
     race is not put off by anyone: it starts at its hour for everyone. */
  async wait(key: string, step: number, max: number): Promise<{ ok: boolean; startsAt?: number; more?: boolean; onHour?: boolean }> {
    const r = this.race();
    if (!r || r.state !== "lobby" || r.round !== 0 || typeof r.startsAt !== "number") return { ok: false };
    if (r.onHour) return { ok: false, onHour: true };
    const s = this.seatByKey(key);
    if (!s || !this.isHere(s.n)) return { ok: false };
    const cap = typeof r.waitMax === "number" ? r.waitMax : r.startsAt + max;
    const next = Math.min(cap, Math.max(r.startsAt, this.now()) + step);
    if (next <= r.startsAt) return { ok: true, startsAt: r.startsAt, more: false };
    this.setRace({ startsAt: next, waitMax: cap });
    await this.ctx.storage.setAlarm(next);
    this.fanout({ t: "wait", startsAt: next, more: next < cap }, null);
    return { ok: true, startsAt: next, more: next < cap };
  }

  async facts(): Promise<{ open: boolean; kind: string | null; state: string | null; seats: number; cap: number; here: number; watching: number; watch: boolean; startsAt?: number; onHour?: boolean }> {
    const r = this.race();
    if (!r || r.state === "finished") return { open: false, kind: r?.kind ?? null, state: r ? this.phase(r) : null, seats: 0, cap: r?.cap ?? 0, here: 0, watching: r ? this.watching() : 0, watch: r ? canWatch(r) : false };
    const seats = this.seats();
    return {
      open: this.phase(r) === "lobby", kind: r.kind, state: this.phase(r), seats: seats.length, cap: r.cap,
      here: seats.filter((s) => this.isHere(s.n)).length, watching: this.watching(), watch: canWatch(r),
      ...(typeof r.startsAt === "number" && r.round === 0 ? { startsAt: r.startsAt, ...(r.onHour ? { onHour: true } : {}) } : {}),
    };
  }

  /* Who is in the room, for the page behind its link (codes.ts): each
     seat as its row shows it, with the account behind it for the Worker
     alone, which leaves out anyone the asker has a block with and passes
     no id on. Nothing of a room that has started or ended. */
  async who(): Promise<{ open: boolean; state: string | null; board: string; cap: number; watch: boolean; seats: (SeatView & { user: string | null })[] }> {
    const r = this.race();
    if (!r || this.phase(r) !== "lobby") return { open: false, state: r ? this.phase(r) : null, board: r?.board ?? "", cap: r?.cap ?? 0, watch: false, seats: [] };
    return { open: true, state: "lobby", board: r.board, cap: r.cap, watch: canWatch(r), seats: this.seats().map((s) => ({ ...this.view(s), user: s.user || null })) };
  }

  /* Whether a person is in this room now, in a race that has not ended,
     and whether it may be watched (the open track, open-track.ts): the
     room's own word, so nobody is said to be here who is not. */
  async here(key: string): Promise<{ here: boolean; watch: boolean; state: string | null }> {
    const r = this.race();
    if (!r || r.state === "finished") return { here: false, watch: false, state: r ? this.phase(r) : null };
    const s = this.seatByKey(key);
    return { here: !!s && this.isHere(s.n) && !s.away, watch: canWatch(r), state: this.phase(r) };
  }

  /* What the Worker needs to replay a seat's log: the race it is on, or
     null when this person has no run to send (not a racer, or the race is
     over or not started). */
  async target(key: string): Promise<{ board: string; seed: number; raceId: string; round: number; code: string; handle: string; guest: boolean; user: string } | null> {
    const r = this.race();
    if (!r || r.state !== "countdown") return null;
    if (this.now() > r.at + r.clock + RUN_GRACE_MS) return null;
    const s = this.seatByKey(key);
    if (!s || !s.racer || DONE_STATES.includes(s.state)) return null;
    return { board: r.board, seed: r.seed, raceId: r.raceId, round: r.round, code: r.code, handle: s.handle, guest: !!s.guest, user: s.user };
  }

  /* The replayed run of a seat, from the Worker (B8). The room adds its
     own check, which the recorded duel cannot make: it saw the race
     happen. A log that claims a shorter time than the room saw pass,
     beyond two seconds of allowance, is refused; so is one longer than
     the time since the start. `claimed` is the replay's numbers. */
  async submit(key: string, claimed: { wpm: number; acc: number; ms: number }): Promise<{ ok: boolean; code: string | null }> {
    const t = await this.target(key);
    if (!t) return { ok: false, code: "closed" };
    const r = this.race()!;
    const s = this.seatByKey(key)!;
    const now = this.now();
    const sinceStart = now - r.at;
    const seenFirst = s.first_at;
    const seenLast = s.last_at ?? this.lastP.get(s.n) ?? null;
    const tooLong = claimed.ms > sinceStart + TIME_ALLOWANCE_MS;
    const tooShort = seenFirst != null && seenLast != null && claimed.ms < seenLast - seenFirst - TIME_ALLOWANCE_MS;
    if (tooLong || tooShort) {
      await this.refuseSeat(s, r);
      return { ok: false, code: "not_counted" };
    }
    this.run(`UPDATE seat SET state = 'counted', wpm = ?, acc = ?, ms = ? WHERE n = ?`, claimed.wpm, claimed.acc, claimed.ms, s.n);
    await this.maybeFinish();
    return { ok: true, code: null };
  }

  /* A run the replay refused: no result, the seat listed last as Not
     counted, and the seat's sockets are told why. */
  async refuse(key: string): Promise<void> {
    const r = this.race();
    const s = this.seatByKey(key);
    if (!r || !s || !s.racer || r.state !== "countdown" || DONE_STATES.includes(s.state)) return;
    await this.refuseSeat(s, r);
  }

  private async refuseSeat(s: Seat, _r: Race) {
    this.run(`UPDATE seat SET state = 'not counted' WHERE n = ?`, s.n);
    for (const x of this.socks()) if (x.att.role === "seat" && x.att.n === s.n) send(x.ws, { t: "err", code: "not_counted" });
    await this.maybeFinish();
  }

  /* ------------------------------------------------------------- the socket */

  protected isOpen() { return !!this.race(); }
  protected attOf(who: Person, header: (name: string) => string): Att {
    const worn = header("X-Live-Worn"), flag = header("X-Live-Flag"), body = header("X-Live-Body");
    return {
      role: "pending", n: -1, ...who, worn: /^[a-z0-9,-]{1,600}$/.test(worn) ? worn : "", flag: /^[a-z]{2}$/.test(flag) ? flag : "",
      body: /^b[1-9]:[a-z0-9:-]{5,61}$/.test(body) ? body : "",
      w: 0, c: 0, bad: 0, phr: 0,
    };
  }

  async webSocketMessage(ws: WebSocket, raw: string | ArrayBuffer): Promise<void> {
    const att = ws.deserializeAttachment() as Att | null;
    if (!att) { try { ws.close(4400, "bad"); } catch { /* gone */ } return; }
    if (typeof raw !== "string") { this.strike(ws, att, "bad_message"); return; }
    const parsed = parseClient(raw, MAX_FRAME_BYTES);
    if (!parsed.ok && parsed.why === "too_big") { this.err(ws, "too_big", 4413); return; }
    const now = this.now();
    if (now - att.w >= 1000) { att.w = now; att.c = 0; }
    att.c++;
    if (att.c > MESSAGES_PER_SECOND) { this.strike(ws, att, "rate"); return; }
    if (!parsed.ok) { this.strike(ws, att, "bad_message"); return; }
    const msg = parsed.msg as Record<string, unknown> & { t: string };
    if (att.role === "pending" && msg.t !== "hello") { this.strike(ws, att, "bad_message"); return; }
    ws.serializeAttachment(att);
    const r = this.race();
    if (!r) { this.err(ws, "not_open", 4404); return; }

    switch (msg.t) {
      case "hello": return this.hello(ws, att, msg.seat as string | null | undefined);
      case "sync": send(ws, { t: "sync", c: msg.c, s: now }); return;
      case "snap": this.sweepGone(); this.checkMaker(); await this.sendRoom(ws, att); return;
      case "away": return this.onAway(ws, att, !!msg.on);
      case "leave": return this.onLeave(ws, att);
      case "mute": return this.onMute(ws, att, msg.n as number, !!msg.on);
      case "ready": return this.onReady(ws, att, r, !!msg.on);
      case "start": return this.onStart(ws, att, r);
      case "p": return this.onP(ws, att, r, msg.i as number, msg.ms as number, msg.e as number);
      case "done": return this.onDone(ws, att, r, msg.ms as number);
      case "say": return this.onSay(ws, att, msg.k as number);
      case "again": return this.onAgain(ws, att, r);
      case "watch": return this.onWatch(ws, att, r, !!msg.on);
      case "sit": return this.onSit(ws, att, r);
    }
  }

  /* hello: a seat, or a place to watch. */
  private async hello(ws: WebSocket, att: Att, token: string | null | undefined) {
    if (att.role !== "pending") { this.strike(ws, att, "bad_message"); return; }
    await this.ctx.blockConcurrencyWhile(async () => {
      const r = this.race()!;
      this.sweepGone();
      this.checkMaker();
      const mine = this.seatByKey(att.key);
      if (mine) {
        if (token && !timingSafeEqual(await sha256Hex(token), mine.token_hash)) { this.err(ws, "bad_message", 4400); return; }
        /* Taking the seat over: the first socket becomes a watcher. */
        for (const x of this.socks()) {
          if (x.ws !== ws && x.att.role === "seat" && x.att.n === mine.n) {
            x.att.role = "watch"; x.att.n = -1; x.ws.serializeAttachment(x.att);
            this.err(x.ws, "taken_over");
            await this.sendRoom(x.ws, x.att);
            this.announceWatching(ws);
          }
        }
        att.role = "seat"; att.n = mine.n;
        this.run(`UPDATE seat SET gone_at = NULL WHERE n = ?`, mine.n);
        ws.serializeAttachment(att);
        await this.sendRoom(ws, att);
        this.tellAuto(ws);
        this.fanout({ t: "seat", n: mine.n, here: true }, mine.n, ws);
        return;
      }
      const seats = this.seats();
      const free = this.phase(r) === "lobby" && seats.length < r.cap && !att.key.startsWith("w:");
      if (free) { await this.takeSeat(ws, att, r); return; }
      /* Everyone else watches (B4): a late arrival, a full room, a seat
         not ready at Start. */
      if (!canWatch(r)) { this.err(ws, "no_watch", 4403); return; }
      if (this.watching(ws) >= WATCHERS) { this.err(ws, "full", 4409); return; }
      att.role = "watch";
      ws.serializeAttachment(att);
      await this.sendRoom(ws, att);
      this.announceWatching(ws);
    });
  }

  /* A free seat for this socket (a hello into a lobby, or a watcher's
     sit). */
  private async takeSeat(ws: WebSocket, att: Att, r: Race) {
    const seats = this.seats();
    const taken = new Set(seats.map((s) => s.n));
    let n = 0;
    while (taken.has(n)) n++;
    const tok = await this.tokenFor(r, att.key);
    this.run(
      `INSERT INTO seat (n, key, user, handle, pic, rank, guest, token_hash) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      n, att.key, att.user, att.handle, att.pic, att.rank, att.guest ? 1 : 0, await sha256Hex(tok),
    );
    this.run(`INSERT OR REPLACE INTO look (n, worn, flag) VALUES (?, ?, ?)`, n, att.worn || null, att.flag || null);
    this.run(`INSERT OR REPLACE INTO coat (n, body) VALUES (?, ?)`, n, att.body || null);
    const was = att.role;
    att.role = "seat"; att.n = n;
    ws.serializeAttachment(att);
    await this.hideBlocked(n, att.user);
    await this.sendRoom(ws, att);
    const s = this.seatByN(n)!;
    for (const look of this.look([s])) this.fanout(look, n, ws);
    this.fanout({ t: "seat", n, join: this.view(s) }, n, ws);
    if (was === "watch") this.announceWatching(ws);
    /* A Race now whose start is due begins a moment after this arrival
       (the alarm calls the countdown with everyone here). Somebody who
       presses Race now after this is never sent here: the service joins
       a room only while its start is more than a second and a half away
       (now.ts), so they get the next room, at once. */
    if (this.dueNow(r)) await this.ctx.storage.setAlarm(this.now() + NOW_ARRIVE_MS);
    await this.maybeAuto();
    /* Somebody who sits in a group its maker holds is told so. */
    if (this.race()!.hold) this.tellAuto(ws);
  }

  /* The maker changes the race's length before the first start (release
     990; open-rooms.ts, PUT /live/race/<code>/board): a words board of 10,
     25, 50 or 100, as the sheet that made races offered. Every page is
     sent the room again, which names its board, as a page from before
     the release understands too. Not a Race now or the daily race, whose
     text is chosen with its recordings, and not once a race has begun. */
  async setBoard(board: string): Promise<{ ok: boolean }> {
    const r = this.race();
    if (!r || r.state !== "lobby" || r.round !== 0 || typeof r.startsAt === "number") return { ok: false };
    if (r.board === board) return { ok: true };
    this.setRace({ board });
    for (const x of this.socks()) await this.sendRoom(x.ws, x.att);
    return { ok: true };
  }

  /* When a group will start by itself, or that it is held, to one page:
     after the room's own message, to a person who sits or comes back. */
  private tellAuto(ws: WebSocket) {
    const r = this.race()!;
    if (r.state !== "lobby" || r.kind !== "group" || r.round !== 0 || typeof r.startsAt === "number") return;
    if (r.hold) send(ws, { t: "wait", startsAt: 0, more: false });
    else if (typeof r.autoAt === "number" && r.autoAt > 0) send(ws, { t: "wait", startsAt: r.autoAt, more: false });
  }

  /* Is this a Race now's lobby whose wait is over? Not the daily race,
     which starts at its hour for everyone. */
  private dueNow(r: Race): boolean {
    return r.state === "lobby" && r.round === 0 && typeof r.startsAt === "number" && !r.onHour && this.now() >= r.startsAt - 50;
  }

  /* sit (L5): a watcher asks for a free seat, in the lobby or after the
     finish. Not a strike when it cannot have one. */
  private async onSit(ws: WebSocket, att: Att, r: Race) {
    if (att.role !== "watch") { this.err(ws, "no_seat"); return; }
    const phase = this.phase(r);
    if (phase === "countdown" || phase === "racing") { this.err(ws, "busy"); return; }
    if (att.key.startsWith("w:") || this.seatByKey(att.key) || this.seats().length >= r.cap) { this.err(ws, "no_seat"); return; }
    await this.ctx.blockConcurrencyWhile(async () => { await this.takeSeat(ws, att, r); });
  }

  /* watch (L5): the maker's Open to watch switch. Turned off, the watchers
     already here are told and let go. Not while a race is under way, since
     nothing on a racer's screen changes then. */
  private async onWatch(ws: WebSocket, att: Att, r: Race, on: boolean) {
    if (att.role !== "seat") { this.err(ws, "watching"); return; }
    const me = this.seatByN(att.n);
    if (!me || me.key !== r.maker) { this.err(ws, "not_maker"); return; }
    const phase = this.phase(r);
    if (phase === "countdown" || phase === "racing") { this.err(ws, "busy"); return; }
    if (on && r.lock) { this.err(ws, "locked"); return; }
    if (canWatch(r) === on) return;
    this.setRace({ watch: on });
    if (!on) for (const x of this.socks()) if (x.att.role === "watch") this.err(x.ws, "no_watch", 4403);
    for (const x of this.socks()) if (x.att.role === "seat") await this.sendRoom(x.ws, x.att);
  }

  /* Two people of whom one blocked the other may both be seated, and the
     room hides each from the other entirely (B13). The block is read from
     D1, where it lives. */
  private async hideBlocked(n: number, user: string) {
    if (!user) return;
    const others = this.seats().filter((s) => s.n !== n && s.user);
    if (!others.length) return;
    const q = await this.env.DB.prepare(
      `SELECT user_id, blocked_id FROM blocks WHERE (user_id = ?1 AND blocked_id IN (${others.map((_, i) => `?${i + 2}`).join(", ")}))
                                                 OR (blocked_id = ?1 AND user_id IN (${others.map((_, i) => `?${i + 2}`).join(", ")}))`,
    ).bind(user, ...others.map((s) => s.user)).all<{ user_id: string; blocked_id: string }>().catch(() => ({ results: [] }));
    for (const b of q.results ?? []) {
      const other = others.find((s) => s.user === (b.user_id === user ? b.blocked_id : b.user_id));
      if (other) this.run(`INSERT OR IGNORE INTO hide (a, b) VALUES (?, ?)`, Math.min(n, other.n), Math.max(n, other.n));
    }
  }

  /* Makership of a group passes to the lowest-numbered seat that is here
     (other than `exceptN`); everyone is told by a seat message with
     `maker`. False when nobody else is here. */
  private passMaker(exceptN: number | null, except?: WebSocket): boolean {
    const r = this.race();
    if (!r || r.kind !== "group") return false;
    const next = this.seats().find((x) => x.n !== exceptN && this.isHere(x.n, except));
    if (!next) return false;
    this.setRace({ maker: next.key });
    this.fanout({ t: "seat", n: next.n, maker: true }, null, except);
    return true;
  }
  /* A maker whose socket has been gone past the grace hands the room on,
     the next time anyone asks (no timer). */
  private checkMaker() {
    const r = this.race();
    if (!r || r.kind !== "group") return;
    const ms = this.seatByKey(r.maker);
    if (ms && !this.isHere(ms.n) && ms.gone_at != null && ms.gone_at < this.now() - RECONNECT_GRACE_MS) this.passMaker(ms.n);
  }

  /* A lobby seat whose person has been gone past the grace is freed, the
     next time anyone asks (no timer, B6). */
  private sweepGone() {
    const r = this.race();
    if (!r || r.state !== "lobby") return;
    const limit = this.now() - RECONNECT_GRACE_MS;
    for (const s of this.seats()) {
      if (s.gone_at != null && s.gone_at < limit && !this.isHere(s.n)) {
        if (s.key === r.maker) this.passMaker(s.n);
        this.run(`DELETE FROM seat WHERE n = ?`, s.n);
        this.run(`DELETE FROM hide WHERE a = ? OR b = ?`, s.n, s.n);
        this.fanout({ t: "seat", n: s.n, left: true }, null);
      }
    }
  }

  private async onAway(ws: WebSocket, att: Att, on: boolean) {
    if (att.role !== "seat") return;
    this.run(`UPDATE seat SET away = ? WHERE n = ?`, on ? 1 : 0, att.n);
    this.fanout({ t: "seat", n: att.n, away: on }, att.n, ws);
    /* A race never starts on a person whose page is out of view (release
       tba): a seat's Ready is the page's own now, and must mean somebody
       is there. Back in view, the race of two may start, and a group
       counts this person again. */
    if (!on && this.race()?.state === "lobby") { await this.maybeStart(); await this.maybeAuto(); }
  }

  private async onLeave(ws: WebSocket, att: Att) {
    if (att.role === "seat") {
      const r = this.race()!;
      const s = this.seatByN(att.n);
      /* The maker of a duel leaving its lobby, by Leave or by Type it now,
         closes the room (B2): the link is the recorded duel from then on. */
      if (s && s.key === r.maker) {
        /* A group's Start is the maker's alone (L4): when the maker goes,
           the lowest-numbered seat still here takes over, so the room is
           never left with nobody to press Start. With nobody else here a
           lobby (or a finished group) closes, and a duel's maker leaving
           its lobby closes it, as before. */
        const handed = r.kind === "group" && this.passMaker(s.n, ws);
        if (!handed && (r.state === "lobby" || (r.kind === "group" && r.state === "finished"))) {
          await this.closeRoom("closed");
          return;
        }
      }
      if (s) {
        if (r.state === "lobby" || (r.state === "finished")) {
          this.run(`DELETE FROM seat WHERE n = ?`, s.n);
          this.run(`DELETE FROM hide WHERE a = ? OR b = ?`, s.n, s.n);
          this.fanout({ t: "seat", n: s.n, left: true }, null, ws);
          if (r.state === "finished" && r.kind === "duel") await this.maybeAgain();
        } else if (s.racer && !DONE_STATES.includes(s.state)) {
          /* Leaving a race gives it up: listed as did not finish. */
          this.run(`UPDATE seat SET state = 'did not finish', gone_at = ? WHERE n = ?`, this.now(), s.n);
          this.fanout({ t: "seat", n: s.n, here: false }, s.n, ws);
          await this.maybeFinish();
        }
      }
    }
    try { ws.close(1000, "left"); } catch { /* gone */ }
    if (att.role === "watch") this.announceWatching(ws, true);
  }

  private onMute(ws: WebSocket, att: Att, n: number, on: boolean) {
    if (!this.seatByN(n)) { this.err(ws, "bad_message"); return; }
    if (on) this.run(`INSERT OR IGNORE INTO mute (listener, n) VALUES (?, ?)`, att.key, n);
    else this.run(`DELETE FROM mute WHERE listener = ? AND n = ?`, att.key, n);
  }

  private async onReady(ws: WebSocket, att: Att, r: Race, on: boolean) {
    if (att.role !== "seat") { this.err(ws, "watching"); return; }
    if (r.state !== "lobby") { this.err(ws, "closed"); return; }
    this.run(`UPDATE seat SET ready = ? WHERE n = ?`, on ? 1 : 0, att.n);
    this.fanout({ t: "seat", n: att.n, ready: on }, att.n, ws);
    /* A group's maker who is not ready holds the race: it no longer
       starts by itself, and Start begins it. Ready again lets it go. No
       new message: a page from before the release has the same button,
       and its Not ready means what it says. */
    if (r.kind === "group" && typeof r.startsAt !== "number") {
      const me = this.seatByN(att.n);
      if (me && me.key === r.maker) {
        if (!on) {
          this.setRace({ hold: true, autoAt: 0 });
          await this.ctx.storage.setAlarm(this.now() + LOBBY_ALONE_MS);
          this.fanout({ t: "wait", startsAt: 0, more: false }, null);
        } else if (r.hold) { this.setRace({ hold: false }); await this.maybeAuto(); }
      }
    }
    await this.maybeStart();
  }

  /* A group race starts by itself (release 983): once two are here, its
     countdown is called AUTO_GROUP_MS after the latest person sat, with
     everyone here, ready or not. Each arrival puts it off again, so eight
     people who come one by one all get in. Told to every page as the
     `wait` message a Race now has: a page from before the release pays no
     heed to it in a friends' lobby, and still gets the start. Not a Race
     now or the daily race, which have their own clocks, and not after a
     first race, where Race again asks each person. */
  private async maybeAuto() {
    const r = this.race()!;
    if (r.state !== "lobby" || r.round !== 0 || r.kind !== "group" || typeof r.startsAt === "number" || r.hold) return;
    /* Two in view: somebody whose page is hidden is not waited for, and
       is not counted. */
    if (this.seats().filter((s) => this.isHere(s.n) && !s.away).length < 2) return;
    const at = this.now() + AUTO_GROUP_MS;
    this.setRace({ autoAt: at });
    await this.ctx.storage.setAlarm(at);
    this.fanout({ t: "wait", startsAt: at, more: false }, null);
  }

  /* B3: a duel starts when both seats are ready. A group race (L4) never
     starts by itself: its maker presses Start (onStart). */
  private async maybeStart() {
    const r = this.race()!;
    if (r.state !== "lobby" || r.kind !== "duel") return;
    const seats = this.seats();
    const ready = seats.filter((s) => s.ready);
    /* Both ready, and both in view: a page that is hidden, or a phone that
       is locked, is not a person ready to race (release 983). */
    if (seats.length === r.cap && ready.length === seats.length && seats.every((s) => !s.away)) await this.startCountdown(ready.map((s) => s.n));
  }

  /* start (L4, B4): the maker of a group race begins the round once at
     least two seats are ready, counting the maker, whose Start is also
     their own Ready. A seat not ready, or not here, does not race this
     round. In a lobby the ready seats are the ones that pressed Ready;
     after a race they are the ones that pressed Race again. The refusals
     are not strikes: a person who presses Start at the wrong moment has
     done nothing wrong. */
  private async onStart(ws: WebSocket, att: Att, r: Race) {
    if (att.role !== "seat") { this.err(ws, "watching"); return; }
    if (r.kind !== "group" || (r.state !== "lobby" && r.state !== "finished")) { this.err(ws, "busy"); return; }
    const me = this.seatByN(att.n);
    if (!me || me.key !== r.maker) { this.err(ws, "not_maker"); return; }
    const flag = r.state === "lobby" ? "ready" : "again";
    const going = this.seats().filter((s) => s.n !== me.n && s[flag] && this.isHere(s.n));
    if (going.length < 1) { this.err(ws, "too_few"); return; }
    if (!me.ready) {
      this.run(`UPDATE seat SET ready = 1 WHERE n = ?`, me.n);
      this.fanout({ t: "seat", n: me.n, ready: true }, me.n, ws);
    }
    await this.startCountdown([me.n, ...going.map((s) => s.n)].sort((a, b) => a - b));
  }

  /* The room picks the seed when the countdown is called and sends it with
     the start, so everyone has the text for the same five seconds (B8). The
     start is a time on the room's clock, not an arrival (B5). */
  private async startCountdown(racers: number[]) {
    const r = this.race()!;
    const seed = typeof r.fixed === "number" ? r.fixed : crypto.getRandomValues(new Uint32Array(1))[0]!;
    const chars = rankedText(r.board, seed).length;
    const clock = raceClockMs(chars);
    /* A Race now's first round is against recordings and waits for nobody:
       a shorter countdown (limits.ts). The daily race counts as any race. */
    const at = this.now() + (typeof r.startsAt === "number" && !r.onHour && r.round === 0 ? NOW_COUNTDOWN_MS : COUNTDOWN_MS);
    const round = r.round + 1;
    const raceId = `${r.code}.${round}`;
    this.pos.clear();
    this.hist.clear();
    this.lastP.clear();
    this.run(`UPDATE seat SET racer = 0, state = 'watch', again = 0, first_at = NULL, last_at = NULL, wpm = NULL, acc = NULL, ms = NULL`);
    for (const n of racers) this.run(`UPDATE seat SET racer = 1, state = 'racing' WHERE n = ?`, n);
    this.setRace({ state: "countdown", seed, at, clock, chars, round, raceId });
    await this.ctx.storage.setAlarm(Math.min(at + IDLE_MS, at + clock + RUN_GRACE_MS));
    this.fanout({ t: "start", board: r.board, seed, at }, null);
    this.ctx.waitUntil(this.env.DB.prepare(
      `INSERT OR REPLACE INTO live_races (id, code, round, kind, board, seed, maker_id, started_at, open_watch) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
    ).bind(raceId, r.code, round, r.kind, r.board, seed, r.maker.startsWith("u:") ? r.maker.slice(2) : null, nowIso(), canWatch(r) ? 1 : 0).run()
      .catch((e) => console.error("[guerillatype-api] live: the race row failed", e)));
  }

  private onP(ws: WebSocket, att: Att, r: Race, i: number, ms: number, e: number) {
    if (att.role !== "seat") { this.err(ws, "watching"); return; }
    if (this.phase(r) !== "racing") { this.err(ws, "not_racing"); return; }
    const s = this.seatByN(att.n);
    if (!s || !s.racer || s.state !== "racing") { this.err(ws, "not_racing"); return; }
    /* A position past the end of the text, or faster than the ceiling
       allows (B8), counts against the socket. Ten characters of slack
       cover a burst at the start. */
    if (i > r.chars || e > r.chars || i > (judgeOf(this.env).flagWpm * 5 / 60) * (ms / 1000) + 10) { this.strike(ws, att, "bad_message"); return; }
    if (s.first_at == null) this.run(`UPDATE seat SET first_at = ? WHERE n = ?`, this.now(), s.n);
    this.lastP.set(s.n, this.now());
    this.pos.set(s.n, { i, ms, e });
    const h = this.hist.get(s.n) || this.hist.set(s.n, []).get(s.n)!;
    if (h.length < HIST) h.push({ i, ms, e });
    this.fanout({ t: "p", n: s.n, i, ms, e }, s.n, ws);
  }

  private onDone(ws: WebSocket, att: Att, r: Race, ms: number) {
    if (att.role !== "seat") { this.err(ws, "watching"); return; }
    if (this.phase(r) !== "racing") { this.err(ws, "not_racing"); return; }
    const s = this.seatByN(att.n);
    if (!s || !s.racer || s.state !== "racing") { this.err(ws, "not_racing"); return; }
    this.run(`UPDATE seat SET state = 'typed', last_at = ? WHERE n = ?`, this.now(), s.n);
    /* The time a racer claims as they finish is shown to the others until
       the replayed result comes. It is never passed on as less than the
       room itself saw pass between that racer's first position and now,
       within the allowance a log has (TIME_ALLOWANCE_MS): a page whose
       clock went wrong, or a false claim, cannot show a run of a
       millisecond on anyone's screen. The result is the replay's, as ever. */
    /* With no position ever seen from this seat, which no real page does,
       the time since Go stands in. */
    const seen = this.now() - (typeof s.first_at === "number" && s.first_at > 0 ? s.first_at : r.at) - TIME_ALLOWANCE_MS;
    this.fanout({ t: "fin", n: s.n, ms: Math.max(ms, Math.round(seen), 0) }, s.n, ws);
  }

  private onSay(ws: WebSocket, att: Att, k: number) {
    if (att.role !== "seat") { this.err(ws, "watching"); return; }
    const now = this.now();
    if (now - att.phr < PHRASE_GAP_MS) { this.err(ws, "rate"); return; }
    if (k < 0 || k >= PHRASES.length) { this.err(ws, "bad_message"); return; }
    att.phr = now;
    ws.serializeAttachment(att);
    const muted = new Set(this.rows<{ listener: string }>(`SELECT listener FROM mute WHERE n = ?`, att.n).map((m) => m.listener));
    for (const s of this.socks()) {
      if (s.ws === ws || s.att.role === "pending" || muted.has(s.att.key)) continue;
      if (s.att.role === "seat" && s.att.n !== att.n && this.hidden(s.att.n, att.n)) continue;
      send(s.ws, { t: "say", n: att.n, k });
    }
  }

  private async onAgain(ws: WebSocket, att: Att, r: Race) {
    if (att.role !== "seat") { this.err(ws, "watching"); return; }
    if (r.state !== "finished") { this.err(ws, "closed"); return; }
    this.run(`UPDATE seat SET again = 1 WHERE n = ?`, att.n);
    this.fanout({ t: "again", n: att.n }, att.n, ws);
    if (r.kind === "group") {
      /* In a group, Race again is the seat's Ready for the next round; the
         maker's Start begins it. */
      this.run(`UPDATE seat SET ready = 1 WHERE n = ?`, att.n);
      this.fanout({ t: "seat", n: att.n, ready: true }, att.n, ws);
      return;
    }
    await this.maybeAgain();
  }

  /* Race again keeps the room: when everyone who raced and is still here
     has pressed it, a new countdown starts on a fresh text. */
  private async maybeAgain() {
    const r = this.race()!;
    if (r.state !== "finished" || r.kind !== "duel") return;
    const seats = this.seats();
    if (seats.length < 2) return;
    /* Everyone who raced and is still here must press it; anyone else
       who pressed it joins. */
    const pressed = seats.filter((s) => s.again);
    const waiting = seats.filter((s) => s.racer && !s.again && this.isHere(s.n));
    if (pressed.length < 2 || waiting.length) return;
    await this.startCountdown(pressed.map((s) => s.n));
  }

  /* ------------------------------------------------- an idle racer */

  /* When a racer who has not finished typing was last heard from: their
     last position, else their first, else the start. */
  private lastKey(s: Seat, r: Race): number {
    const heard = this.lastP.get(s.n);
    if (heard !== undefined) return Math.max(heard, r.at);
    return s.first_at != null ? Math.max(s.first_at, this.born, r.at) : r.at;
  }
  /* The soonest a racer still typing would be idle, or null. */
  private nextIdleAt(r: Race): number | null {
    let soon: number | null = null;
    for (const s of this.seats()) {
      if (!s.racer || s.state !== "racing") continue;
      const at = this.lastKey(s, r) + IDLE_MS;
      if (soon === null || at < soon) soon = at;
    }
    return soon;
  }
  /* Racers with no key for IDLE_MS become watchers. Their run ends as a
     dropped racer's does: did not finish, no result, nothing counted. They
     are told why, and the others see the seat leave the race. */
  private async moveIdle(r: Race) {
    const now = this.now();
    if (now < r.at) return;
    for (const s of this.seats()) {
      if (!s.racer || s.state !== "racing" || this.lastKey(s, r) + IDLE_MS > now + 50) continue;
      this.run(`UPDATE seat SET state = 'did not finish', gone_at = ? WHERE n = ?`, now, s.n);
      const moved: WebSocket[] = [];
      for (const x of this.socks()) {
        if (x.att.role === "seat" && x.att.n === s.n) {
          x.att.role = "watch"; x.att.n = -1; x.ws.serializeAttachment(x.att);
          moved.push(x.ws);
        }
      }
      this.fanout({ t: "seat", n: s.n, here: false }, s.n, moved[0]);
      for (const ws of moved) {
        this.err(ws, "idle");
        await this.sendRoom(ws, ws.deserializeAttachment() as Att);
      }
      if (moved.length) this.announceWatching(undefined, false, true);
    }
    await this.maybeFinish();
  }

  /* ------------------------------------------------ the end of a race */

  private async maybeFinish() {
    const r = this.race();
    if (!r || r.state !== "countdown") return;
    const racers = this.seats().filter((s) => s.racer);
    if (racers.length && racers.every((s) => DONE_STATES.includes(s.state))) await this.finish();
  }

  /* The results, from the replays, listed best first: counted by time,
     to the millisecond (engine/places.js), then not counted, then did not
     finish. Two with the same time share a place.

     A race one person ran has no place: there was nobody to be placed
     among. Recordings and pacers are drawn by the page and hold no seat
     here, so a room with one racer is such a race, and its row carries
     place 0, which the list shows as no number and which is stored so
     (finish). Two people who raced are placed as before, whether or not
     both finished. */
  private resultList() {
    const order = (st: string) => (st === "counted" ? 0 : st === "not counted" ? 1 : 2);
    const rows = this.seats().filter((s) => s.racer).sort((a, b) => order(a.state) - order(b.state) || a.n - b.n)
      .map((s) => ({ n: s.n, wpm: s.wpm ?? 0, acc: s.acc ?? 0, ms: s.ms ?? 0, state: s.state, counted: s.state === "counted" }));
    const alone = rows.length < 2;
    return placed(rows).map((r) => ({ n: r.n, place: alone ? 0 : r.place, wpm: r.wpm, acc: r.acc, ms: r.ms, state: r.state }));
  }

  private async finish() {
    const r = this.race()!;
    const racers = this.seats().filter((s) => s.racer);
    for (const s of racers) if (!DONE_STATES.includes(s.state)) this.run(`UPDATE seat SET state = 'did not finish' WHERE n = ?`, s.n);
    const list = this.resultList();
    this.run(`UPDATE seat SET again = 0, ready = 0`);
    this.setRace({ state: "finished", endedAt: this.now() });
    await this.ctx.storage.setAlarm(this.now() + CLEAR_AFTER_MS);
    this.fanout({ t: "result", list }, null);
    /* The race is over: racers see who watched. */
    this.announceWatching(undefined, false, true);
    const raceId = r.raceId;
    const inOrder = list.filter((x) => x.state === "counted").map((x) => ({ x, s: racers.find((s) => s.n === x.n)! }));
    this.ctx.waitUntil((async () => {
      const stmts = [this.env.DB.prepare(`UPDATE live_races SET ended_at = ? WHERE id = ?`).bind(nowIso(), raceId)];
      for (const { x, s } of inOrder) {
        /* Go to their first key, by the room's clock (RR5b). */
        const start = s.first_at == null ? null : Math.max(0, s.first_at - r.at);
        stmts.push(this.env.DB.prepare(`UPDATE live_race_runs SET place = ?, start_ms = ? WHERE race_id = ? AND handle = ?`).bind(x.place, start, raceId, s.handle));
      }
      await this.env.DB.batch(stmts);
      /* A duel between two signed-in people goes into their record as an
         open duel's does (duel-record.ts): both counted, both accounts,
         and nothing kept for a guest. The record itself keeps nothing for
         a blocked pair or for anyone who turned Keep my duel record off. */
      if (r.kind === "duel" && inOrder.length === 2 && inOrder.every((p) => p.s.user && !p.s.guest)) {
        const [first, second] = inOrder;
        await recordResult(this.env, {
          a: first!.s.user, b: second!.s.user, aWpm: first!.x.wpm, bWpm: second!.x.wpm,
          winner: first!.x.place === second!.x.place ? "tie" : "a", kind: "duel", src: "live", ref: r.code,
        }).catch((e) => console.error("[guerillatype-api] live: the duel record failed", e));
      }
    })().catch((e) => console.error("[guerillatype-api] live: the results row failed", e)));
  }

  /* ------------------------------------------------------ hibernation */

  async webSocketClose(ws: WebSocket, code: number): Promise<void> {
    try { ws.close(code === 1005 || code === 1006 ? 1000 : code, "closed"); } catch { /* already closed */ }
    const att = ws.deserializeAttachment() as Att | null;
    if (att && att.role === "watch") { this.announceWatching(ws, true); return; }
    if (!att || att.role !== "seat") return;
    if (this.isHere(att.n, ws)) return;
    this.run(`UPDATE seat SET gone_at = ? WHERE n = ?`, this.now(), att.n);
    this.fanout({ t: "seat", n: att.n, here: false }, att.n, ws);
  }

  /* The room is over: every socket is told why and closed, and everything
     the room kept is cleared. */
  private async closeRoom(code: string) {
    for (const s of this.ctx.getWebSockets()) { this.err(s, code, 1000); }
    await this.ctx.storage.deleteAll();
    this.makeTables();
    this.raceCache = undefined;
    this.pos.clear();
    this.hist.clear();
  }

  /* The next moment the room must act without a message (B11, B14). */
  async alarm(): Promise<void> {
    const r = this.race();
    if (!r) { await this.ctx.storage.deleteAll(); this.makeTables(); return; }
    const closeAll = (code: string) => this.closeRoom(code);
    if (r.state === "lobby" && typeof r.startsAt === "number" && r.round === 0 && this.now() >= r.startsAt - 50) {
      /* Race now (release 540): the wait is over, and everyone here races,
         ready or not; the recordings fill the rest. Nobody here, and the
         room closes. */
      const here = this.seats().filter((s) => this.isHere(s.n)).map((s) => s.n).sort((a, b) => a - b);
      /* Nobody here yet. A Race now starts when its first person arrives
         (takeSeat), since a slow phone may take longer to reach the room
         than the room waits; it closes only if nobody comes at all. The
         daily race starts at its hour, and with nobody there it closes. */
      if (!here.length && !r.onHour && this.now() < r.startsAt + NOW_EMPTY_MS - 50) { await this.ctx.storage.setAlarm(r.startsAt + NOW_EMPTY_MS); return; }
      if (!here.length) { await closeAll("lobby_timeout"); return; }
      for (const n of here) this.run(`UPDATE seat SET ready = 1 WHERE n = ?`, n);
      await this.startCountdown(here);
      return;
    }
    if (r.state === "lobby" && r.round === 0 && typeof r.autoAt === "number" && r.autoAt > 0 && !r.hold && this.now() >= r.autoAt - 50) {
      /* A group that starts by itself (release 983): everyone here and in
         view races, ready or not, and each page is told who was made
         ready, since a page counts its racers by that. Somebody whose
         page is hidden then sits this race out, and can join the next.
         Fewer than two in view, and it waits for the next arrival. */
      const here = this.seats().filter((s) => this.isHere(s.n) && !s.away);
      this.setRace({ autoAt: 0 });
      if (here.length < 2) { await this.ctx.storage.setAlarm(this.now() + LOBBY_ALONE_MS); return; }
      for (const s of here) if (!s.ready) { this.run(`UPDATE seat SET ready = 1 WHERE n = ?`, s.n); this.fanout({ t: "seat", n: s.n, ready: true }, s.n); }
      await this.startCountdown(here.map((s) => s.n).sort((a, b) => a - b));
      return;
    }
    if (r.state === "lobby") {
      /* A lobby with one person in it closes after 15 minutes. With two
         people still here it waits another 15. */
      const here = this.seats().filter((s) => this.isHere(s.n)).length;
      if (here >= 2) { await this.ctx.storage.setAlarm(this.now() + LOBBY_ALONE_MS); return; }
      await closeAll("lobby_timeout");
      return;
    }
    if (r.state === "countdown") {
      const last = r.at + r.clock + RUN_GRACE_MS;
      if (this.now() >= last - 50) { await this.finish(); return; }
      /* Not the end yet: this is the idle check, and the next one, a
         second away at least by the clock the alarm goes by. A time already
         past would ring at once, and ring again, for as long as the room's
         own clock had not reached it. */
      await this.moveIdle(r);
      if (this.race()?.state === "countdown") {
        await this.ctx.storage.setAlarm(Math.max(Math.min(this.nextIdleAt(r) ?? last, last), new Date().getTime() + 1000));
      }
      return;
    }
    await closeAll("closed");
  }
}
