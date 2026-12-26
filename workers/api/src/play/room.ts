import type { Env } from "../env.js";
import { judgeOf } from "../judge.js";
import { CLEAR_AFTER_MS, LOBBY_ALONE_MS, RECONNECT_GRACE_MS } from "../live/limits.js";
import { GAMES, PLAYS, SAYS, parseClient } from "../../../../src/assets/js/together/messages.js";
import { readLog } from "../../../../src/assets/js/together/keylog.js";
import { sha256Hex, timingSafeEqual } from "../crypto.js";
import { ACTS } from "../../../../src/assets/js/together/acts.js";
import { NotKept, SeatRoom, type Att, type Seat } from "./seats.js";
import { ROUND_MESSAGES, ROUND_MS, roundOf, spendPlay } from "./limits.js";
import { HttpError } from "../http.js";

/* A game played together (plans/games.md, section 7): the referee. One
   GameRoom for each room, named by its code. It decides who sits where,
   the seed, the start, the state everyone must agree on and the result;
   the rules are the site's own modules (together/acts.js), which the
   page draws from and the balance gate plays.

   NO TICK. A strike and a beat are worked out from the seed and the start.
   The rules are carried on to the present when a message comes, and the
   one alarm is the next moment something falls due with nobody typing. It
   is set for the strike or the beat itself, once, and moved only if that
   passes with someone still to be heard.

   EVERY SEAT IS PLAYED. A seat with nobody in it, a person who has not
   said they are ready, and one whose connection dropped are all played by
   the game, and shown so. The person takes the seat over the moment they
   are ready or back, in the middle of a round or not, so nobody waits for
   another's connection and nobody arrives too late.

   WHAT IT KEEPS. The seats as they change, and a copy of the state, at most
   one each fifteen seconds. A person who drops needs only the seats. The
   copy is for a room taken out of memory in mid-round, which is rare: a
   round is never quiet for the ten seconds that put a room to sleep. Such a
   room takes up from its copy and forgives what fell due meanwhile.
   All of it goes ten minutes after the last round. Nothing is written
   anywhere else: these games feed no board.

   THE ROUND'S PROOF (plans/games-together.md, T1), for a game that gives
   one (together/acts.js). When a round ends the room keeps what the
   game's rules say of the round and what it took from each seat. Each
   browser then posts its seat's keys once, the room plays them again on
   the game's rules, and a seat whose keys come to what the room took is
   marked as typed by a person. The marks are told to everyone. A room
   taken out of memory in mid-round may have lost part of what it took;
   its seats are then never marked, which claims nothing. */

export type GameId = "raid" | "tug" | "fire";
type Info = { code: string; game: GameId; size: number; maker: string; state: "lobby" | "play" | "finished"; seed: number; at: number; order: number[]; round: number; won: boolean };
type Rules = {
  s: { version: number; over: string }; to(t: number): void; wake(): number | null; soon(): number | null; woke(t: number): void; save(): unknown; round?(): unknown;
  give(n: number, game: boolean, t: number, pace?: number): void;
};
type Part = Record<string, number>;
type Proof = { part(r: Rules, n: number): Part | null; replay(round: unknown, n: number, log: [number, string][]): Part | null; same?(a: Part, b: Part): boolean };
type Act = {
  order(seed: number, won: boolean): number[]; make(o: unknown): Rules; state(r: Rules): unknown;
  act(r: Rules, n: number, m: unknown, t: number): boolean | Record<string, unknown>; proof?: Proof;
};
/* The games, what a message does in each, and which messages play: the
   site's own tables, in copies a test may add a made-up game to. */
export const TABLES = {
  acts: { ...ACTS } as unknown as Record<string, Act>,
  games: { ...GAMES } as unknown as Record<string, { sizes: number[]; seats(size: number): number; side(n: number, size: number): number }>,
  plays: { ...PLAYS } as Record<string, string>,
};
const acts = TABLES.acts, games = TABLES.games;
/* Who typed a seat (TYPED in together/end-card.js). */
export const MARK = { none: 0, person: 1, game: 2, unproved: 3 } as const;
const sameParts = (a: Part, b: Part) => { const k = Object.keys(a); return k.length === Object.keys(b).length && k.every((x) => Number.isFinite(a[x]) && a[x] === b[x]); };
export const LEAD_MS = 4_000;
export const SAVE_MS = 15_000;

export class GameRoom extends SeatRoom {
  private info: Info | null | undefined;
  private live: Rules | null = null;
  private told = -1;
  private savedAt = 0;
  private alarmAt = 0;
  private paidTo = 0;
  private messages = 0;
  private whole = true;

  /* ---- for the base ---- */
  private get i(): Info | null { return this.info === undefined ? (this.info = this.read<Info>("info")) : this.info; }
  private set(patch: Partial<Info>) { this.info = { ...this.i!, ...patch }; this.put("info", this.info); }
  protected isOpen() { return !!this.i; }
  protected seatCap() { return games[this.i!.game]!.seats(this.i!.size); }
  protected tokenName(key: string) { return `play-seat:${this.i!.code}:${key}`; }
  protected parse(raw: string, max: number) { return parseClient(raw, max); }
  protected phrases() { return SAYS.length; }
  protected makerKey() { return this.i!.maker; }
  protected setMaker(key: string) { this.set({ maker: key }); }

  /* ---- calls from the Worker ---- */
  async open(o: { code: string; game: GameId; size: number; maker: string }): Promise<boolean> {
    if (this.i) return false;
    this.makeTables();
    this.info = { ...o, state: "lobby", seed: 0, at: 0, order: [], round: 0, won: false };
    this.put("info", this.info);
    await this.wakeAt(this.now() + LOBBY_ALONE_MS);
    return true;
  }
  async facts(user = ""): Promise<{ open: boolean; game: GameId | null; size: number; free: number }> {
    if (!this.i || (await this.blocked(user))) return { open: false, game: null, size: 0, free: 0 };
    return { open: true, game: this.i.game, size: this.i.size, free: this.seatCap() - this.seats().length };
  }
  async seated(key: string): Promise<boolean> { return !!this.i && this.seats().some((s) => s.key === key); }

  /* ---- what everyone is told ---- */
  private async tell(ws: WebSocket, att: Att, seats = this.seats()) {
    const i = this.i!;
    /* How the seats' people look, just before the room it is about. */
    const list = this.looks(seats);
    if (list.length) this.to(ws, { t: "look", list });
    this.to(ws, {
      t: "room", game: i.game, size: i.size, state: i.state, maker: seats.find((s) => s.key === i.maker)?.n ?? -1,
      you: { n: att.n, token: await this.token(att.key) },
      seats: seats.map((s) => ({ n: s.n, handle: s.handle, pic: s.pic, rank: s.rank, guest: !!s.guest, ready: !!s.ready, here: this.isHere(s.n), away: !!s.away, pace: s.pace })),
      round: i.round, seed: i.seed, at: i.at, order: i.order,
    });
  }
  protected async tellAll() {
    const seats = this.seats();
    for (const s of this.socks()) if (s.att.n >= 0) await this.tell(s.ws, s.att, seats);
  }
  private tellMarks(ws?: WebSocket) {
    const m = this.i && this.i.state === "finished" ? this.read<number[]>("marks") : null;
    if (!m) return;
    const msg = { t: "marks", r: this.i!.round, m };
    if (ws) this.to(ws, msg); else this.toAll(msg);
  }
  private tellState(ws?: WebSocket) {
    if (!this.i) return;   // it closed meanwhile
    const m = { t: "st", r: this.i!.round, s: acts[this.i!.game]!.state(this.rules()!) };
    if (ws) this.to(ws, m); else this.toAll(m);
  }

  /* ---- the round ---- */
  private rules(): Rules | null {
    const i = this.i;
    if (!i || i.state === "lobby") return null;
    if (this.live) return this.live;
    const kept = this.read("save");
    this.live = this.make(kept);
    /* Taken up from a copy in mid-round: what was done since the copy is lost, so the round is not proved. */
    if (kept && i.state === "play") { this.live.woke(this.now()); this.whole = false; }
    return this.live;
  }
  private make(saved: unknown): Rules {
    const i = this.i!, seats = this.seats(), g = games[i.game]!;
    return acts[i.game]!.make({
      seed: i.seed, start: i.at, order: i.order, saved, keysPerSec: (judgeOf(this.env).flagWpm * 5) / 60,
      seats: Array.from({ length: g.seats(i.size) }, (_, n) => {
        const s = seats.find((x) => x.n === n);
        return { side: g.side(n, i.size), pace: s ? s.pace : this.partyPace(seats), game: !s || !this.playing(s) };
      }),
    });
  }
  /* A seat with nobody in it types at the middle of the party's paces. */
  private partyPace(seats: Seat[]): number {
    const p = seats.map((s) => s.pace).sort((a, b) => a - b);
    return p[Math.floor((p.length - 1) / 2)] ?? 40;
  }
  private playing(s: Seat) { return !!s.ready && this.isHere(s.n); }

  private async start() {
    const now = this.now();
    /* A block made since they sat down holds from this round on: the maker
       stays, and then whoever sat down first. */
    const kept: Seat[] = [], mk = this.makerKey();
    for (const s of this.seats().sort((a, b) => Number(b.key === mk) - Number(a.key === mk) || a.n - b.n)) {
      if (!(await this.blocked(s.user, kept.map((k) => k.user)))) { kept.push(s); continue; }
      this.clearSeat(s.n);
      for (const x of this.socks()) if (x.att.n === s.n) { x.att.n = -1; x.ws.serializeAttachment(x.att); this.err(x.ws, "not_open", 4404); }
    }
    const i = this.i!, seed = crypto.getRandomValues(new Uint32Array(1))[0]!;
    this.set({ state: "play", seed, at: now + LEAD_MS, order: acts[i.game]!.order(seed, i.won), round: i.round + 1 });
    this.live = this.make(null);
    this.paidTo = 0;
    this.told = -1;
    this.whole = true;
    for (const k of ["marks", "parts", "round"]) this.run(`DELETE FROM kv WHERE k = ?`, k);
    this.save(true);
    await this.tellAll();
    await this.carryOn();
  }
  private save(now = false) {
    if (!now && this.now() - this.savedAt < SAVE_MS) return;
    this.savedAt = this.now();
    this.put("save", this.live!.save());
  }
  /* The rules brought to the present, everyone told what changed, and the
     next alarm set. */
  private async carryOn() {
    const r = this.rules();
    if (!r || this.i!.state !== "play") return;
    const now = this.now();
    r.to(now);
    if (r.s.version !== this.told) { this.told = r.s.version; this.tellState(); this.save(); }
    if (r.s.over) { await this.finish(r); return; }
    this.paidTo ||= this.i!.at + roundOf(this.i!.game).ms;
    if (now > this.paidTo) { this.paidTo = now + ROUND_MS; if (!(await this.again())) return; }
    const soon = r.soon() ?? 0;
    await this.wakeAt(Math.max(now + 20, soon > now ? soon : r.wake() ?? 0));
  }
  private async finish(r: Rules) {
    this.save(true);
    this.keepProof(r);
    this.set({ state: "finished", won: this.i!.won || (this.i!.game === "raid" && r.s.over === "won") });
    this.run(`UPDATE seat SET ready = 0`);
    this.sweepGone();
    await this.tellAll();
    this.tellMarks();
    await this.wakeAt(this.now() + CLEAR_AFTER_MS);
  }
  /* ---- the round's proof ---- */
  /* What the round was and what each seat did, kept once at its end. A
     round this room did not hold whole in memory is not kept. */
  private keepProof(r: Rules) {
    const p = acts[this.i!.game]!.proof;
    if (!p || !r.round || !this.whole) return;
    const parts = Array.from({ length: this.seatCap() }, (_, n) => p.part(r, n));
    this.put("round", r.round());
    this.put("parts", parts);
    this.put("marks", parts.map((x) => (x ? MARK.none : MARK.game)));
  }
  /* A seat's keys for the round just over, by the seat's own token. It is
     heard once a seat a round; the answer is the seat's mark, or null
     where there is nothing to prove. */
  async prove(seat: string, round: number, keys: string): Promise<{ mark: number } | null> {
    const i = this.i;
    if (!i || i.state !== "finished" || round !== i.round) return null;
    const p = acts[i.game]!.proof, marks = this.read<number[]>("marks"), hash = await sha256Hex(seat);
    const mine = this.seats().find((s) => timingSafeEqual(hash, s.token_hash));
    if (!p || !marks || !mine || marks[mine.n] === undefined) return null;
    if (marks[mine.n] !== MARK.none) return { mark: marks[mine.n]! };
    const took = (this.read<(Part | null)[]>("parts") ?? [])[mine.n], log = readLog(keys) as [number, string][] | null;
    let got: Part | null = null;
    /* A log that breaks the game's rules is a log that did not play. */
    try { got = log ? p.replay(this.read("round"), mine.n, log) : null; } catch { got = null; }
    marks[mine.n] = took && got && (p.same ?? sameParts)(took, got) ? MARK.person : MARK.unproved;
    this.put("marks", marks);
    this.tellMarks();
    return { mark: marks[mine.n]! };
  }

  private async wakeAt(t: number) {
    if (Math.abs(t - this.alarmAt) < 5) return;
    try { await this.ctx.storage.setAlarm(t); } catch (e) { throw new NotKept(String((e as Error)?.message ?? e)); }
    this.alarmAt = t;
  }

  /* ---- people ---- */
  private give(n: number) {
    const r = this.rules(), s = this.seat(n);
    if (r && this.i!.state === "play") r.give(n, !s || !this.playing(s), this.now(), s ? s.pace : undefined);
  }
  protected async onSeat(n: number, what: "new" | "back" | "gone" | "left") {
    const i = this.i!;
    if (i.state !== "play") this.sweepGone();
    /* A room everyone has left is over at once. */
    if (what === "left" && !this.seats().some((s) => this.isHere(s.n)) && i.state !== "play") { await this.close("closed"); this.forget(); return; }
    this.give(n);
    await this.tellAll();
    if (i.state === "play") {
      await this.carryOn();
      for (const x of this.socks()) if (x.att.n === n) this.tellState(x.ws);
    } else if (i.state === "finished") {
      for (const x of this.socks()) if (x.att.n === n) { this.tellState(x.ws); this.tellMarks(x.ws); }
    }
  }

  protected async on(ws: WebSocket, att: Att, m: Record<string, unknown> & { t: string }) {
    const i = this.i!;
    if (m.t in TABLES.plays) {
      const r = this.rules();
      /* Refused, or for a round that has ended: told how things stand. No
         strike, since a slow connection does this to honest people. */
      const at = this.now(), took = r && i.state === "play" && TABLES.plays[m.t] === i.game && acts[i.game]!.act(r, att.n, m, at);
      /* What was done, at the room's time, to every seat: its own too. */
      if (took && typeof took === "object") this.toAll({ t: "did", r: i.round, n: att.n, at, d: took });
      await this.carryOn();
      if (!took && r) this.tellState(ws);
      return;
    }
    if (m.t === "ready") {
      this.run(`UPDATE seat SET ready = ? WHERE n = ?`, m.on ? 1 : 0, att.n);
      this.give(att.n);
      await this.tellAll();
      return this.carryOn();
    }
    if (i.state === "play") { this.err(ws, "busy"); return; }
    if (m.t === "pace") { this.run(`UPDATE seat SET pace = ? WHERE n = ?`, m.p, att.n); return this.tellAll(); }
    if (m.t === "move") {
      const n = m.n as number;
      if (n >= this.seatCap() || this.seat(n)) { this.err(ws, "no_seat"); return; }
      this.run(`UPDATE seat SET n = ? WHERE n = ?`, n, att.n);
      att.n = n;
      ws.serializeAttachment(att);
      return this.tellAll();
    }
    if (m.t === "start") {
      this.sweepGone();
      if (this.seat(att.n)?.key !== this.makerKey()) { this.err(ws, "not_maker"); return; }
      await this.alone(async () => {
        if (this.i!.state === "play") return;
        const { counts } = roundOf(this.i!.game);
        try { await spendPlay(this.env, att.key, "play_round", counts); } catch (e) {
          if (!(e instanceof HttpError)) throw e;
          this.err(ws, "spent");
          return;
        }
        /* What was counted pays for that many times the messages. */
        this.messages = Math.max(this.messages, 0) - (counts - 1) * ROUND_MESSAGES;
        this.run(`UPDATE seat SET ready = 1 WHERE n = ?`, att.n);
        await this.start();
      });
    }
  }

  protected forget() { this.info = null; this.live = null; this.alarmAt = 0; this.told = -1; this.paidTo = 0; }

  /* ---- what the day allows (limits.ts) ---- */
  protected async tally(): Promise<boolean> {
    if (++this.messages < ROUND_MESSAGES) return true;
    this.messages = 0;
    return this.again();
  }
  /* One more round counted against the maker and the day, or the room is
     closed and everyone told why. */
  private async again(): Promise<boolean> {
    if (!this.i) return true;
    try { await spendPlay(this.env, this.makerKey(), "play_round"); return true; } catch (e) {
      if (!(e instanceof HttpError)) throw e;
      await this.close("spent");
      this.forget();
      return false;
    }
  }

  async alarm(): Promise<void> {
    try { await this.rang(); } catch (e) { await this.ended(e); }
  }
  private async rang(): Promise<void> {
    this.alarmAt = 0;
    const i = this.i;
    if (!i) return;
    const here = this.seats().filter((s) => this.isHere(s.n)).length;
    if (i.state === "play") {
      /* Nobody here for longer than a dropped connection takes to return. */
      const gone = this.seats().every((s) => !this.isHere(s.n) && (s.gone_at ?? 0) < this.now() - RECONNECT_GRACE_MS);
      if (!gone) return this.carryOn();
    } else if (i.state === "lobby" && here >= 2) {
      return this.wakeAt(this.now() + LOBBY_ALONE_MS);
    }
    await this.close(i.state === "lobby" ? "lobby_timeout" : "closed");
    this.forget();
  }
}
