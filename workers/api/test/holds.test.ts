/* What an account may show as its own (release 612a; social/holds.ts),
   and the runs on a page whose best runs are off. */
import { env } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import { anonHeaders, call, clearAll, signIn } from "./social-helpers.js";
import { cleanSummary, onlyHeld } from "../src/profile/routes.js";
import { RECORD_NEEDED, mayShowSql, shownOf } from "../src/social/holds.js";

beforeEach(clearAll);
const PROFILE = "11111111-2222-4333-8444-555555555555";
const KB = "keyboard-form-60", CAPS = "keyboard-caps-olive", CASE = "keyboard-case-silver", RIPPLE = "keyboard-lights-ripple", FLAG = "flag-cc-fr";
const FEATS = ["keyboard-caps-gold", "keyboard-streak-100", "keyboard-lights-afterglow"];
const summary = (over: Record<string, unknown> = {}) => ({
  streakDays: 2, bests: { "time:60": { wpm: 70, acc: 98 } }, achievements: 0, activity: {}, show: { records: true, keyboard: true, quarters: true },
  keyboard: KB, build: { name: "Evening", settings: { feel: "tactile", light: { mode: "ripple", color: "blue" } }, parts: [CAPS, CASE, RIPPLE] },
  quarters: { step: 3, kind: "field", places: { keyboard: KB, flag: FLAG, shelf: "shelf-brass" } }, ...over,
});
const now = () => new Date().toISOString();
const purse = (id: string) => env.DB.prepare("INSERT INTO trade_purses (user_id, coins, imported_at, imported_coins, imported_items, updated_at) VALUES (?, 0, ?, 0, 0, ?)").bind(id, now(), now()).run();
const give = (id: string, ...items: string[]) => env.DB.batch(items.map((i) => env.DB.prepare("INSERT INTO trade_holdings (user_id, item, serial, got_at, how) VALUES (?, ?, NULL, ?, 'buy')").bind(id, i, now())));
const page = async (w: any) => (await call("GET", `/u/${w.u.handle}`, anonHeaders())).json<any>();
const publish = (w: any, s: unknown) => call("PUT", "/me/public", w.h, { profileId: PROFILE, summary: s });

describe("a page shows only what the account holds", () => {
  it("once it has a record: the rest is left out, and the page is saved", async () => {
    const a = await signIn();
    await purse(a.u.id);
    await give(a.u.id, CASE);
    const r = await publish(a, summary());
    expect(r.status).toBe(200);
    for (const s of [(await r.json<any>()).summary, (await page(a)).summary]) {
      expect(s.keyboard).toBeUndefined();
      expect(s.build).toEqual({ name: "Evening", settings: { feel: "tactile", light: { color: "blue" } }, parts: [CASE] });
      expect(s.quarters.places).toEqual({ shelf: "shelf-brass" });
      expect(s.streakDays).toBe(2);
    }
  });
  it("and a thing sold or traded away leaves at the next read, and comes back with it", async () => {
    const a = await signIn();
    await purse(a.u.id);
    await give(a.u.id, KB, CAPS, CASE, RIPPLE, FLAG);
    await publish(a, summary());
    expect((await page(a)).summary).toMatchObject({ keyboard: KB, build: { settings: { light: { mode: "ripple" } }, parts: [CAPS, CASE, RIPPLE] }, quarters: { places: { keyboard: KB, flag: FLAG } } });
    await env.DB.prepare("DELETE FROM trade_holdings WHERE user_id = ? AND item IN (?, ?)").bind(a.u.id, KB, CAPS).run();
    const s = (await page(a)).summary;
    expect([s.keyboard, s.build.parts, s.quarters.places.keyboard, s.quarters.places.flag]).toEqual([undefined, [CASE, RIPPLE], undefined, FLAG]);
    await give(a.u.id, KB);
    expect((await page(a)).summary.keyboard).toBe(KB);
  });
  it("things earned by a feat, which the service has no record of, are believed", async () => {
    const a = await signIn();
    await purse(a.u.id);
    await publish(a, summary({ keyboard: "keyboard-streak-100", build: { name: "Evening", settings: { light: { mode: "afterglow" } }, parts: ["keyboard-caps-gold", "keyboard-lights-afterglow"] } }));
    const s = (await page(a)).summary;
    expect([s.keyboard, s.build.parts, s.build.settings.light.mode]).toEqual(["keyboard-streak-100", ["keyboard-caps-gold", "keyboard-lights-afterglow"], "afterglow"]);
    expect([...await shownOf(env as any, a.u.id, FEATS, true)].sort()).toEqual([...FEATS].sort());
  });
  it("an account with no record is believed for now, and after the second step shows only what is free", async () => {
    expect(RECORD_NEEDED).toBe(false);
    const a = await signIn();
    await publish(a, summary());
    expect((await page(a)).summary).toMatchObject({ keyboard: KB, build: { parts: [CAPS, CASE, RIPPLE] } });
    const later = await onlyHeld(env as any, a.u.id, cleanSummary(summary()), true);
    expect([later.keyboard, later.build!.parts, later.quarters!.places]).toEqual([undefined, [], { shelf: "shelf-brass" }]);
    /* A build of the free choices alone is untouched. */
    const free = cleanSummary(summary({ keyboard: undefined, quarters: undefined, build: { name: "Evening", settings: { form: "split" }, parts: [] } }));
    expect(await onlyHeld(env as any, a.u.id, free, true)).toEqual(free);
  });
  it("a flag beside the codename goes by the same rule, now and after", async () => {
    const a = await signIn(), b = await signIn(), c = await signIn();
    for (const w of [a, b, c]) expect((await call("PUT", "/me/flag", w.h, { flag: "fr" })).status).toBe(200);
    await purse(b.u.id); await purse(c.u.id); await give(c.u.id, FLAG);
    const shows = async (needed: boolean) => (await env.DB.prepare(`SELECT u.id FROM users u WHERE u.flag = 'fr' AND ${mayShowSql("u.id", "'flag-cc-' || u.flag", needed)}`).all<any>()).results.map((r) => r.id).sort();
    expect(await shows(false)).toEqual([a.u.id, c.u.id].sort());
    expect(await shows(true)).toEqual([c.u.id]);
    expect((await call("PUT", "/me/flag", b.h, { flag: "fr" })).status).toBe(409);
  });
});

describe("Show my best runs", () => {
  const entry = (id: string) => env.DB.prepare(
    `INSERT INTO lb_entries (user_id, board, period, wpm, raw, acc, consistency, ms, at, proof_key, seed) VALUES (?, 'time-60', 'all', 88.5, 90, 98, 80, 60000, ?, 'k', 1)`,
  ).bind(id, now()).run();
  it("off, the page has no best run of either kind, nor an address of one; the board keeps its entry", async () => {
    const a = await signIn();
    await entry(a.u.id);
    await publish(a, summary());
    const on = await page(a);
    expect(on.verified["time-60"].wpm).toBe(88.5);
    await publish(a, summary({ show: { records: false, keyboard: true } }));
    const off = await page(a);
    expect([off.verified, off.summary.bests]).toEqual([{}, {}]);
    expect(JSON.stringify(off)).not.toMatch(/88\.5|proof/);
    expect((await env.DB.prepare("SELECT COUNT(*) AS n FROM lb_entries WHERE user_id = ?").bind(a.u.id).first<any>()).n).toBe(1);
  });
});
