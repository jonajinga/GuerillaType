import { env } from "cloudflare:test";
import { activeMsOfLog } from "../../../src/assets/js/engine/active-time.js";
import { beforeEach, describe, expect, it } from "vitest";
import { recordSkill, recordTime, sweepTimeSkill } from "../src/lb/time-skill.js";
import { periodOf, rankedText, shiftPeriod } from "../../../src/assets/js/engine/ranked.js";
import { verifyRun, VERIFY_LIMITS } from "../../../src/assets/js/engine/verify.js";
import { PARAMS } from "../../../src/assets/js/engine/skill.js";
import {
  FAIR_ACC, SKILL_KEEP_RUNS, SKILL_MIN_KEYS, SKILL_MIN_RUNS, countedMs, effectiveWpm, isSkillRun, skillOf, timeText,
} from "../../../src/assets/js/engine/time-skill.js";
import { anonHeaders, call, clearAll, honestSubmission, pack, putEntry, signIn, typeRun } from "./social-helpers.js";

/* Time typed and Skill (release 88; plans/boards.md, "Release 88, Time
   typed and skill boards"): time typed in runs the server replayed, by
   day, week, month and year, for people on the boards; and a standing
   board of measured speed per language and layout, from replayed ranked runs. */

beforeEach(clearAll);

type Who = Awaited<ReturnType<typeof signIn>>;
const week = () => periodOf("week", Date.now()) as string;
const at = (msAgo: number) => new Date(Date.now() - msAgo).toISOString();
const timeRows = async (w: Who) =>
  (await env.DB.prepare("SELECT period, ms, runs FROM lb_time WHERE user_id = ? ORDER BY period").bind(w.u.id).all<any>()).results;
/* On a board: an entry, as a pressed Submit leaves. */
const onBoard = (w: Who) => putEntry(w.u.id, "time-15", "all", 50, at(60_000));
const getTime = async (q = "", h: Record<string, string> = anonHeaders()) => {
  const r = await call("GET", `/lb/time-typed${q}`, h);
  return { r, out: r.status === 200 ? await r.json<any>() : await r.json<any>().catch(() => null) };
};
const getSkill = async (q = "", h: Record<string, string> = anonHeaders()) => {
  const r = await call("GET", `/lb/skill${q}`, h);
  return { r, out: r.status === 200 ? await r.json<any>() : null };
};
const run = (ms: number, acc = 98, board = "time-60") => ({ board, ms, acc });

describe("the rules", () => {
  it("a run counts its own replayed length, at the boards' accuracy floor, within its test's length", () => {
    expect(FAIR_ACC).toBe(VERIFY_LIMITS.minAcc);
    expect(countedMs(run(60_000))).toBe(60_000);
    expect(countedMs(run(60_000, 94.9))).toBe(0);
    expect(countedMs(run(61_001))).toBe(0);              // longer than a 60-second test can be
    expect(countedMs(run(500))).toBe(0);                 // under a second
    expect(countedMs(run(20 * 60_000, 99, "words-50"))).toBe(0); // past a word test's ticket
    expect(countedMs(run(5 * 60_000, 99, "words-500"))).toBe(5 * 60_000);
    expect(countedMs(run(60_000, 99, "no-such-board"))).toBe(0);
  });

  it("Skill takes timed and word tests of the ranked words, 30 seconds or longer", () => {
    expect(isSkillRun("time-60", 60_000)).toBe(true);
    expect(isSkillRun("time-30-pl", 30_000)).toBe(true);
    expect(isSkillRun("words-50", 29_999)).toBe(false);
    expect(isSkillRun("time-15", 15_000)).toBe(false);
    for (const b of ["time-60-pn", "code-py", "quote-short", "daily", "weekly", "year", "hour"]) expect(isSkillRun(b, 60_000)).toBe(false);
  });

  it("weighs a track as skill.js weighs XP, from each run's effective speed", () => {
    expect(effectiveWpm(100, 100)).toBe(100);
    expect(effectiveWpm(104, 99)).toBeCloseTo(100, 6);   // a miss costs LAMBDA keystrokes
    const runs = [{ wpm: 60, cons: 80, keys: 400 }, { wpm: 60, cons: 80, keys: 300 }];
    expect(skillOf(runs)).toBeNull();                      // too few runs
    expect(skillOf([...runs, { wpm: 60, cons: 80, keys: 50 }])).toBeNull(); // too few keystrokes
    const s = skillOf([...runs, { wpm: 60, cons: 80, keys: 200 }])!;
    expect(s).toEqual({ xp: Math.round(100 * 60 + 10 * 60 + 10 * 60 + 5 * 80), wpm: 60, level: 13, runs: 3, keys: 900 });
    expect(SKILL_MIN_RUNS).toBe(3);
    expect(SKILL_MIN_KEYS).toBe(PARAMS.PROVISIONAL_KEYS);
    /* Only the last 3,000 keystrokes count; a run far from the rest is damped. */
    const many = Array.from({ length: 10 }, () => ({ wpm: 80, cons: 70, keys: 600 }));
    expect(skillOf([...many, { wpm: 10, cons: 0, keys: 600 }])!.wpm).toBe(80);
    const odd = skillOf([{ wpm: 200, cons: 70, keys: 600 }, ...many.slice(0, 4)])!;
    const plain = (200 * 600 + 80 * 2400) / 3000;
    expect(odd.wpm).toBeLessThan(plain);
    expect(odd.wpm).toBeGreaterThan(80);
    expect(skillOf([{ wpm: 200, cons: 50, keys: 1000 }, { wpm: 200, cons: 50, keys: 1000 }, { wpm: 200, cons: 50, keys: 1000 }])!.xp)
      .toBe(Math.round(100 * 200 + 10 * 150 + 10 * 150 + 5 * 50));  // a part is at most 150 wpm
  });

  it("says time plainly", () => {
    expect(timeText(4 * 3600_000 + 12 * 60_000 + 30_000)).toBe("4 h 12 min");
    expect(timeText(12 * 60_000 + 5_000)).toBe("12 min 5 s");
    expect(timeText(45_000)).toBe("45 s");
  });
});

describe("counting time typed", () => {
  it("an accepted ranked run adds its replayed active time to today, this week, this month and this year", async () => {
    const a = await signIn();
    const s = await honestSubmission(a.u.id, "time-60");
    const r = await call("POST", "/lb/submit", a.h, s.body);
    expect((await r.json<any>()).accepted).toBe(true);
    /* Release 311, one measure of time typing: the replay's gaps between
       keys, each one second at most, never more than its length. */
    const span = Math.round(verifyRun({ target: rankedText("time-60", s.t.seed), log: s.log, board: "time-60" }).ms);
    const ms = Math.min(span, activeMsOfLog(s.log));
    expect(ms).toBeGreaterThan(0);
    const now = Date.now();
    const want = ["day", "week", "month", "year"].map((w) => ({ period: periodOf(w, now), ms, runs: 1 }))
      .sort((x, y) => (x.period! < y.period! ? -1 : 1));
    expect(await timeRows(a)).toEqual(want);
  });

  it("a run that overlaps one already counted counts nothing", async () => {
    const a = await signIn();
    for (const seed of [1, 2]) {
      const s = await honestSubmission(a.u.id, "time-30", { seed });
      expect((await (await call("POST", "/lb/submit", a.h, s.body)).json<any>()).accepted).toBe(true);
    }
    const rows = await timeRows(a);
    expect(rows.every((x: any) => x.runs === 1 && x.ms <= 31_000)).toBe(true);
    /* One after it ended counts. */
    expect(await recordTime(env, a.u.id, run(60_000), Date.now() + 90_000)).toBe(60_000);
  });

  it("counts only for someone on the boards, at a fair accuracy, with no time limit first", async () => {
    const off = await signIn();
    expect(await recordTime(env, off.u.id, run(60_000))).toBe(0);           // no entry on any board
    /* An account made a minute ago, on a board: its time counts at once. */
    const fresh = await signIn(60_000);
    await onBoard(fresh);
    expect(await recordTime(env, fresh.u.id, run(60_000))).toBe(60_000);
    const a = await signIn();
    await onBoard(a);
    expect(await recordTime(env, a.u.id, run(60_000, 90))).toBe(0);         // under 95%
    expect(await recordTime(env, a.u.id, run(60_000))).toBe(60_000);
    expect(await timeRows(off)).toHaveLength(0);
    expect(await timeRows(fresh)).not.toHaveLength(0);
  });

  it("a duel's run counts by the server's replay; a quote's own board and a refused run count nothing", async () => {
    const a = await signIn(), b = await signIn();
    await onBoard(a);
    await call("POST", `/friends/${b.u.handle}`, a.h);
    await call("POST", `/friends/${a.u.handle}`, b.h);
    await call("PUT", "/inbox/prefs", b.h, { duels: true });
    const duel = await (await call("POST", "/duels", a.h, { to: b.u.handle })).json<any>();
    const log = typeRun(rankedText(duel.board, duel.seed), duel.board, { seed: 1 });
    expect((await call("POST", `/duels/${duel.id}/run`, a.h, { log: pack(log) })).status).toBe(200);
    const v = verifyRun({ target: rankedText(duel.board, duel.seed), log, board: duel.board });
    const rows = await timeRows(a);
    expect(rows).toHaveLength(4);
    expect(rows[0].ms).toBe(Math.round(v.ms));

    const c = await signIn();
    await onBoard(c);
    const s = await honestSubmission(c.u.id, "words-50");
    const refused = await call("POST", "/lb/submit", c.h, { ...s.body, claimed: { ...s.body.claimed, wpm: s.body.claimed.wpm + 40 } });
    expect((await refused.json<any>()).accepted).toBe(false);
    expect(await timeRows(c)).toHaveLength(0);
  });

  it("no daily cap: run after run adds up", async () => {
    const a = await signIn();
    await onBoard(a);
    let t = Date.now();
    for (let i = 0; i < 30; i++) { t += 61_000; expect(await recordTime(env, a.u.id, run(60_000), t)).toBe(60_000); }
    const day = (await timeRows(a)).find((x: any) => x.period === periodOf("day", t));
    expect(day).toBeDefined();
  });
});

describe("GET /lb/time-typed", () => {
  it("lists this week by default, most time first, public and cached signed out", async () => {
    const a = await signIn(), b = await signIn(), c = await signIn();
    for (const w of [a, b, c]) await onBoard(w);
    const t = Date.now();
    await recordTime(env, a.u.id, run(30_000), t);
    await recordTime(env, b.u.id, run(60_000), t);
    await recordTime(env, c.u.id, run(30_000), t + 1000);  // as much as a, later: after a
    const { r, out } = await getTime();
    expect(r.status).toBe(200);
    expect(r.headers.get("Cache-Control")).toBe("private, max-age=60");
    expect(out.board).toBe("time-typed");
    expect(out.period).toBe(week());
    expect(out.window).toBe("week");
    expect(out.total).toBe(3);
    expect(out.entries.map((e: any) => [e.rank, e.handle, e.ms])).toEqual([[1, b.u.handle, 60_000], [2, a.u.handle, 30_000], [3, c.u.handle, 30_000]]);
    expect(Object.keys(out.entries[0]).sort()).toEqual(["handle", "ms", "pic", "public", "rank", "runs"]);
    expect(Date.parse(out.resetsAt)).toBeGreaterThan(Date.now());
    expect("me" in out).toBe(false);
  });

  it("today, this month and this year as they run now; nothing else", async () => {
    const now = Date.now();
    for (const w of ["day", "month", "year"]) {
      const { r, out } = await getTime(`?period=${periodOf(w, now)}`);
      expect(r.status).toBe(200);
      expect(out.window).toBe(w);
    }
    for (const p of [shiftPeriod(week(), -1), "2026-Q4", "all", "2025", "nonsense"]) {
      expect((await getTime(`?period=${p}`)).r.status).toBe(400);
    }
  });

  it("signed in: private, my own place, the people I blocked hidden with places kept, and why I am not on it", async () => {
    const me = await signIn(), pest = await signIn(), other = await signIn();
    for (const w of [me, pest, other]) await onBoard(w);
    const t = Date.now();
    await recordTime(env, pest.u.id, run(60_000), t);
    await recordTime(env, other.u.id, run(45_000), t);
    await recordTime(env, me.u.id, run(30_000), t);
    await call("POST", `/blocks/${pest.u.handle}`, me.h);
    const { r, out } = await getTime("", me.h);
    expect(r.headers.get("Cache-Control")).toBe("private, no-store");
    expect(out.entries.map((e: any) => [e.rank, e.handle])).toEqual([[2, other.u.handle], [3, me.u.handle]]);
    expect(out.total).toBe(3);
    expect(out.me).toEqual({ rank: 3, ms: 30_000, runs: 1 });
    expect(out.why).toBeNull();

    const fresh = await signIn();
    expect((await getTime("", fresh.h)).out).toMatchObject({ me: null, why: "no_entry" });
    await onBoard(fresh);
    expect((await getTime("", fresh.h)).out).toMatchObject({ me: null, why: null });
  });

  it("Remove my entries takes the time typed with the entries; the sweep takes ended windows", async () => {
    const a = await signIn(), b = await signIn();
    for (const w of [a, b]) await onBoard(w);
    await recordTime(env, a.u.id, run(60_000));
    await recordTime(env, b.u.id, run(60_000));
    expect((await call("DELETE", "/lb/me", a.h)).status).toBe(200);
    expect(await timeRows(a)).toHaveLength(0);
    expect(await env.DB.prepare("SELECT 1 FROM lb_time_clock WHERE user_id = ?").bind(a.u.id).first()).toBeNull();

    await env.DB.prepare("INSERT INTO lb_time (period, user_id, ms, runs, at) VALUES (?, ?, 5, 1, ?)").bind(shiftPeriod(week(), -1), b.u.id, at(8 * 86_400_000)).run();
    await env.DB.prepare("INSERT INTO lb_time (period, user_id, ms, runs, at) VALUES ('2025', ?, 5, 1, ?)").bind(b.u.id, at(400 * 86_400_000)).run();
    await env.DB.prepare("UPDATE lb_time_clock SET until = ? WHERE user_id = ?").bind(Date.now() - 2 * 86_400_000, b.u.id).run();
    await sweepTimeSkill(env);
    expect((await timeRows(b)).map((x: any) => x.period).sort()).toEqual(["day", "week", "month", "year"].map((w) => periodOf(w, Date.now())).sort());
    expect(await env.DB.prepare("SELECT 1 FROM lb_time_clock WHERE user_id = ?").bind(b.u.id).first()).toBeNull();
  });

  it("is a fixed path, not a board", async () => {
    expect((await call("POST", "/lb/time-typed", anonHeaders())).status).toBe(404);
    expect((await call("GET", "/lb/time-typedx", anonHeaders())).status).toBe(404);
  });
});

describe("Skill", () => {
  const keep = (w: Who, layout: string, wpm: number, board = "time-60", raw = wpm, acc = 100, keys = 400) =>
    recordSkill(env, w.u.id, board, layout, { raw, acc, consistency: 80, ms: 60_000, keys });

  it("ranked runs with a layout feed the language's track; a board shows it once there are enough", async () => {
    const a = await signIn();
    const sent = [];
    for (const seed of [1, 2, 3]) {
      const s = await honestSubmission(a.u.id, "time-60", { seed });
      const res = await (await call("POST", "/lb/submit", a.h, { ...s.body, layout: "qwerty" })).json<any>();
      expect(res.accepted).toBe(true);
      sent.push(res.computed);
    }
    /* A run sent with no layout has no track. */
    const s = await honestSubmission(a.u.id, "time-60", { seed: 4 });
    expect((await (await call("POST", "/lb/submit", a.h, s.body)).json<any>()).accepted).toBe(true);
    const runs = (await env.DB.prepare("SELECT lang, layout, wpm, cons, keys FROM lb_skill_runs WHERE user_id = ?").bind(a.u.id).all<any>()).results;
    expect(runs).toHaveLength(3);
    expect(runs.every((r: any) => r.lang === "en" && r.layout === "qwerty")).toBe(true);
    const keys = runs.reduce((n: number, r: any) => n + r.keys, 0);
    const { out } = await getSkill();
    if (keys >= SKILL_MIN_KEYS) {
      const want = skillOf([...runs].reverse())!;
      expect(out.entries).toHaveLength(1);
      expect(out.entries[0]).toMatchObject({ rank: 1, handle: a.u.handle, xp: want.xp, layout: "qwerty" });
    } else {
      expect(out.entries).toHaveLength(0);
    }
    expect(out.board).toBe("skill");
    expect(sent[0].wpm).toBeGreaterThan(0);
  });

  it("ranks by the measured speed, not the stored xp, highest first", async () => {
    const a = await signIn(), b = await signIn();
    for (let i = 0; i < 3; i++) { await keep(a, "qwerty", 60); await keep(b, "qwerty", 65); }
    /* The sum is still stored; give the slower typist the bigger one, and the order must not follow it. */
    await env.DB.prepare("UPDATE lb_skill SET xp = 99999 WHERE user_id = ?").bind(a.u.id).run();
    const out = (await getSkill()).out;
    expect(out.entries.map((e: any) => [e.rank, e.handle, e.wpm])).toEqual([[1, b.u.handle, 65], [2, a.u.handle, 60]]);
    expect(out.entries[1].xp).toBe(99999);
  });

  it("ranks by measured speed per language and layout; every layout shows each person's best track", async () => {
    const a = await signIn(), b = await signIn(), c = await signIn();
    for (let i = 0; i < 3; i++) {
      await keep(a, "qwerty", 60);
      await keep(a, "dvorak", 70);
      await keep(b, "qwerty", 65);
      await keep(c, "qwerty", 90, "time-60-pl");
    }
    const all = (await getSkill()).out;
    expect(all.entries.map((e: any) => [e.rank, e.handle, e.layout])).toEqual([[1, a.u.handle, "dvorak"], [2, b.u.handle, "qwerty"]]);
    expect(all.total).toBe(2);
    expect(all.entries[0]).toMatchObject({ wpm: 70, level: 15, xp: skillOf([1, 2, 3].map(() => ({ wpm: 70, cons: 80, keys: 400 })))!.xp });
    const q = (await getSkill("?layout=qwerty")).out;
    expect(q.entries.map((e: any) => e.handle)).toEqual([b.u.handle, a.u.handle]);
    expect(q.layout).toBe("qwerty");
    const pl = (await getSkill("?lang=pl")).out;
    expect(pl.board).toBe("skill-pl");
    expect(pl.entries.map((e: any) => e.handle)).toEqual([c.u.handle]);
    expect((await getSkill("?lang=xx")).r.status).toBe(400);
    expect((await getSkill("?layout=nope")).r.status).toBe(400);
  });

  it("keeps the last 20 runs of a track, so the standing follows a slowdown", async () => {
    const a = await signIn();
    for (let i = 0; i < 25; i++) await keep(a, "qwerty", 80);
    for (let i = 0; i < 8; i++) await keep(a, "qwerty", 40);
    const n = await env.DB.prepare("SELECT COUNT(*) AS n FROM lb_skill_runs WHERE user_id = ?").bind(a.u.id).first<{ n: number }>();
    expect(n!.n).toBe(SKILL_KEEP_RUNS);
    expect((await getSkill()).out.entries[0].wpm).toBe(40);
  });

  it("signed in: my place, blocks hidden, and how far I have come when not on it", async () => {
    const me = await signIn(), pest = await signIn();
    for (let i = 0; i < 3; i++) await keep(pest, "qwerty", 100);
    await keep(me, "qwerty", 50);
    await call("POST", `/blocks/${pest.u.handle}`, me.h);
    const { r, out } = await getSkill("", me.h);
    expect(r.headers.get("Cache-Control")).toBe("private, no-store");
    expect(out.entries).toHaveLength(0);
    expect(out.total).toBe(1);
    expect(out.me).toBeNull();
    expect(out.mine).toEqual({ runs: 1, keys: 400 });
    for (let i = 0; i < 2; i++) await keep(me, "qwerty", 50);
    expect((await getSkill("", me.h)).out.me).toMatchObject({ rank: 2, layout: "qwerty" });
  });

  it("Remove my entries takes the runs and the standing", async () => {
    const a = await signIn();
    for (let i = 0; i < 3; i++) await keep(a, "qwerty", 60);
    expect((await call("DELETE", "/lb/me", a.h)).status).toBe(200);
    expect((await getSkill()).out.entries).toHaveLength(0);
    expect(await env.DB.prepare("SELECT 1 FROM lb_skill_runs WHERE user_id = ?").bind(a.u.id).first()).toBeNull();
  });
});

describe("the hub's two rows", () => {
  it("Time typed this week and Skill in the language, after the speed boards", async () => {
    const a = await signIn(), b = await signIn();
    for (const w of [a, b]) await onBoard(w);
    await recordTime(env, a.u.id, run(60_000));
    await recordTime(env, b.u.id, run(30_000));
    for (let i = 0; i < 3; i++) await recordSkill(env, b.u.id, "time-60-pl", "qwerty", { raw: 70, acc: 100, consistency: 80, ms: 60_000, keys: 400 });
    const en = await (await call("GET", "/lb/hub", anonHeaders())).json<any>();
    const last = en.boards.slice(-2);
    expect(last[0]).toEqual({ board: "time-typed", period: week(), total: 2, leader: { rank: 1, handle: a.u.handle, ms: 60_000 } });
    expect(last[1]).toEqual({ board: "skill", period: "now", total: 0, leader: null });
    const pl = await (await call("GET", "/lb/hub?lang=pl", b.h)).json<any>();
    const [t, s] = pl.boards.slice(-2);
    expect(t.me).toEqual({ rank: 2, ms: 30_000 });
    expect(s.board).toBe("skill-pl");
    expect(s.leader).toMatchObject({ rank: 1, handle: b.u.handle });
    expect(s.me).toMatchObject({ rank: 1 });
  });
});
