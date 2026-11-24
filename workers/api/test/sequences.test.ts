import { env } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import { call, clearAll, signIn } from "./social-helpers.js";
import { issueSeqTicket } from "../src/lb/sequences.js";
import { SEQUENCE_DIGITS } from "../src/lb/sequence-digits.js";
import { createStream, replaySeq, readSeqLog } from "../../../src/assets/js/sequences/sequences.js";
import { mulberry32 } from "../../../src/assets/js/util/rng.js";
import { LAYOUTS } from "../../../src/assets/js/engine/layouts.js";

/* The endless runs' boards (plans/boards.md, "Endless runs";
   src/lb/sequences.ts): a ticket for each run, spent once; the keys
   played again by the Worker on the same rules against the same digits,
   and only its own count recorded; sudden death; sprints that must
   finish; Pi Day's board; the farthest run near the end of the digits
   shipped; and Post my runs to the boards obeyed. */

beforeEach(clearAll);

const H = 60_000;
const ticketCall = (h: Record<string, string>, board: string) => call("POST", "/lb/sequences/ticket", h, { board });
const submit = (h: Record<string, string>, body: unknown) => call("POST", "/lb/sequences/submit", h, body);

/* A person's keys for the first `n` characters of a sequence's text,
   with a wrong key and its correction now and then (`wrongs`), at a
   hand's uneven gaps. */
function typeText(text: string, n: number, { seed = 1, wrongs = 0, wrongKey = "x" } = {}) {
  const r = mulberry32(seed);
  const t: number[] = [];
  let k = "";
  const gap = () => 120 + Math.floor(r() * 160);
  const every = wrongs ? Math.max(2, Math.floor(n / (wrongs + 1))) : Infinity;
  let made = 0;
  for (let i = 0; i < n; i++) {
    if (i && i % every === 0 && made < wrongs) { t.push(gap()); k += wrongKey; made++; }
    t.push(gap()); k += text[i];
  }
  return { t, k };
}
const claimOf = (seq: string, rule: string, log: { t: number[]; k: string }, digits = "") => {
  const r = replaySeq({ seq, rule, events: readSeqLog(log)!, digits, rows: (LAYOUTS as unknown as Record<string, string[]>).qwerty });
  return { items: r!.items, ms: r!.ms };
};
const piText = (n: number) => ("3." + SEQUENCE_DIGITS.pi!).slice(0, n);

describe("Pi, played again by the Worker", () => {
  it("accepts a run with corrections, at the Worker's own count, this week and all time", async () => {
    const { u, h } = await signIn();
    const tk = await issueSeqTicket(env, u.id, "pi", Date.now() - H);
    const log = typeText(piText(102), 102, { wrongs: 3 });
    const claimed = claimOf("pi", "stop", log, SEQUENCE_DIGITS.pi);
    expect(claimed.items).toBe(100);
    const res = await (await submit(h, { ticket: tk.ticket, board: "pi", log, claimed })).json<any>();
    expect(res.accepted).toBe(true);
    expect(res.computed.items).toBe(100);
    expect(res.computed.errors).toBe(3);
    expect(res.windows.map((w: any) => w.window)).toEqual(["week", "all"]);
    expect(res.rank).toBe(1);
    const b = await (await call("GET", "/lb/sequences/pi", h)).json<any>();
    expect(b.entries[0].score).toBe(100);
    expect(b.me.rank).toBe(1);
    const hub = await (await call("GET", "/lb/sequences/hub", h)).json<any>();
    expect(hub.boards.find((x: any) => x.board === "pi").me.rank).toBe(1);
  });

  it("refuses a run whose count is not what its keys reached, and spends the ticket once", async () => {
    const { u, h } = await signIn();
    const tk = await issueSeqTicket(env, u.id, "pi", Date.now() - H);
    const log = typeText(piText(52), 52);
    const res = await (await submit(h, { ticket: tk.ticket, log, claimed: { items: 80, ms: 9000 } })).json<any>();
    expect(res.accepted).toBe(false);
    expect(res.reason).toBe("mismatch");
    expect(res.computed.items).toBe(50);
    const again = await submit(h, { ticket: tk.ticket, log, claimed: claimOf("pi", "stop", log, SEQUENCE_DIGITS.pi) });
    expect(again.status).toBe(409);
  });

  it("does not count digits past a wrong one never put right", async () => {
    const { u, h } = await signIn();
    const tk = await issueSeqTicket(env, u.id, "pi", Date.now() - H);
    /* The 20th key wrong, and the run ended there. */
    const log = typeText(piText(19) + "x", 20);
    const claimed = claimOf("pi", "stop", log, SEQUENCE_DIGITS.pi);
    expect(claimed.items).toBe(17);
    const res = await (await submit(h, { ticket: tk.ticket, log, claimed })).json<any>();
    expect(res.accepted).toBe(true);
    expect(res.computed.items).toBe(17);
    expect(res.computed.errors).toBe(1);
  });
});

describe("Sudden death", () => {
  it("ends the run on the first wrong key, keeping what came before", async () => {
    const { u, h } = await signIn();
    const tk = await issueSeqTicket(env, u.id, "count-sd", Date.now() - H);
    const text = createStream("count").ensure(200).text;
    const log = typeText(text, 120, { wrongs: 1 });
    const claimed = claimOf("count", "death", log);
    const res = await (await submit(h, { ticket: tk.ticket, board: "count-sd", log, claimed })).json<any>();
    expect(res.accepted).toBe(true);
    expect(res.computed.errors).toBe(1);
    expect(res.computed.chars).toBe(60);
    const stop = claimOf("count", "stop", log);
    expect(stop.items).toBeGreaterThan(res.computed.items);
  });
});

describe("Sprints", () => {
  it("ranks a finished alphabet, and refuses one left short", async () => {
    const { u, h } = await signIn();
    const tk = await issueSeqTicket(env, u.id, "alphabet", Date.now() - H);
    const log = typeText("abcdefghijklmnopqrstuvwxyz", 26);
    const res = await (await submit(h, { ticket: tk.ticket, log, claimed: claimOf("alphabet", "stop", log) })).json<any>();
    expect(res.accepted).toBe(true);
    expect(res.computed.finished).toBe(true);
    const tk2 = await issueSeqTicket(env, u.id, "alphabet", Date.now() - H);
    const short = typeText("abcdefghijklmnopqrstuvwxyz", 20);
    const res2 = await (await submit(h, { ticket: tk2.ticket, log: short, claimed: claimOf("alphabet", "stop", short) })).json<any>();
    expect(res2.accepted).toBe(false);
    expect(res2.reason).toBe("not_finished");
  });

  it("counts the periodic table short of its end by the elements reached", async () => {
    const { u, h } = await signIn();
    const tk = await issueSeqTicket(env, u.id, "elements", Date.now() - H);
    const text = createStream("elements").text;
    const log = typeText(text, 30);
    const res = await (await submit(h, { ticket: tk.ticket, log, claimed: claimOf("elements", "stop", log) })).json<any>();
    expect(res.accepted).toBe(true);
    expect(res.computed.items).toBe(3);
  });

  it("has a board for the keyboard's rows on QWERTY", async () => {
    const { u, h } = await signIn();
    const tk = await issueSeqTicket(env, u.id, "rows", Date.now() - H);
    const text = "qwertyuiop[]\\ \\][poiuytrewq asdfghjkl;' ';lkjhgfdsa zxcvbnm,./ /.,mnbvcxz";
    const log = typeText(text, text.length);
    const res = await (await submit(h, { ticket: tk.ticket, log, claimed: claimOf("rows", "stop", log) })).json<any>();
    expect(res.flags ?? []).toEqual([]);
    expect(res.accepted).toBe(true);
    expect(res.computed.items).toBe(6);
  });
});

describe("Pi Day", () => {
  it("puts a Pi run begun on March 14 on that day's board too, kept afterward", async () => {
    const { u, h } = await signIn();
    const piDay = Date.UTC(2026, 2, 14, 12);
    const tk = await issueSeqTicket(env, u.id, "pi", piDay);
    expect(tk.piDay).toBe(true);
    /* Written as the Worker writes it, since a ticket that old has expired. */
    await env.DB.prepare(`INSERT INTO seq_entries (board, period, user_id, score, ms, chars, errors, at) VALUES ('pi-day', '2026-03-14', ?, 314, 60000, 316, 0, ?)`)
      .bind(u.id, new Date(piDay).toISOString()).run();
    const b = await (await call("GET", "/lb/sequences/pi-day?year=2026", h)).json<any>();
    expect(b.period).toBe("2026-03-14");
    expect(b.window).toBe("day");
    expect(b.entries[0].score).toBe(314);
    expect((await call("POST", "/lb/sequences/ticket", h, { board: "pi-day" })).status).toBe(400);
    expect((await call("GET", "/lb/sequences/pi-day?year=1999", h)).status).toBe(400);
  });
});

describe("Near the end of the digits", () => {
  it("records the farthest run within a tenth of the digits shipped, with no account in it", async () => {
    const { u, h } = await signIn();
    const shipped = SEQUENCE_DIGITS.e!.length;
    const n = Math.ceil(shipped * 0.9) + 2;
    const tk = await issueSeqTicket(env, u.id, "e", Date.now() - 20 * 3600_000);
    const log = typeText(("2." + SEQUENCE_DIGITS.e).slice(0, n), n, { seed: 7 });
    const res = await (await submit(h, { ticket: tk.ticket, log, claimed: claimOf("e", "stop", log, SEQUENCE_DIGITS.e) })).json<any>();
    expect(res.accepted).toBe(true);
    const row = await env.DB.prepare(`SELECT * FROM seq_near_end WHERE constant = 'e'`).first<any>();
    expect(row.reached).toBe(n - 2);
    expect(row.shipped).toBe(shipped);
    expect(Object.keys(row).sort()).toEqual(["at", "constant", "reached", "shipped"]);
  });
});

describe("Posting and removing", () => {
  it("with posting off issues no ticket; Remove my entries takes the runs", async () => {
    const { u, h } = await signIn();
    const tk = await issueSeqTicket(env, u.id, "primes", Date.now() - H);
    const text = createStream("primes").ensure(100).text;
    const log = typeText(text, 40);
    expect((await (await submit(h, { ticket: tk.ticket, log, claimed: claimOf("primes", "stop", log) })).json<any>()).accepted).toBe(true);
    const res = await (await call("DELETE", "/lb/me", h)).json<any>();
    expect(res.removed).toBeGreaterThanOrEqual(1);
    expect((await env.DB.prepare(`SELECT COUNT(*) AS n FROM seq_entries`).first<any>()).n).toBe(0);
    await call("PUT", "/lb/posting", h, { on: false });
    expect(await (await ticketCall(h, "primes")).json<any>()).toEqual({ board: "primes", posting: false });
  });
});
