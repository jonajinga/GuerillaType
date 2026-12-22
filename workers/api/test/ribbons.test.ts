import { env } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import { cleanSummary } from "../src/profile/routes.js";
import { anonHeaders, call, clearAll, signIn } from "./social-helpers.js";

/* Ribbons on a public page, and how rare each is (src/profile/ribbons.ts;
   src/assets/js/engine/ribbons.js, cleanPublicRibbons). */

beforeEach(clearAll);

const PROFILE = "11111111-2222-4333-8444-555555555555";
const SHOW = { records: true, activity: true, library: true, achievements: true, favorites: true, curve: true, ranks: true, quarters: true, keyboard: true, service: true };
const base = (rib: unknown, show: Record<string, boolean> = SHOW) => ({ streakDays: 0, achievements: 3, activity: {}, bests: {}, show, ach: ["wpm-20"], rib });

describe("the ribbons part of a summary", () => {
  it("keeps the site's ids, an order, devices 0 to 4, worn ribbons that are held, and nothing else", () => {
    const out = cleanSummary(base({ o: "mine", w: [["speed", 9], ["y2026", 3], ["games", 2], ["nope", 1], ["speed", 1], ["volume", 1]], h: ["speed", "y2026", "games", "y1999", "<b>"], extra: "x" }));
    expect(out.rib).toEqual({ o: "mine", w: [["speed", 4], ["y2026", 0], ["games", 2]], h: ["speed", "y2026", "games"] });
  });

  it("is dropped while Show my achievements is off, or when nothing is held", () => {
    expect(cleanSummary(base({ o: "site", w: [["speed", 1]], h: ["speed"] }, { ...SHOW, achievements: false })).rib).toBeUndefined();
    expect(cleanSummary(base({ o: "site", w: [], h: [] })).rib).toBeUndefined();
    expect(cleanSummary(base("speed")).rib).toBeUndefined();
  });

  it("keeps the medals held and Dress, only with a medal among the ribbons held", () => {
    expect(cleanSummary(base({ o: "mine", w: [["speed", 4]], h: ["speed", "games"], m: ["speed", "accuracy", "y2026"], d: true })).rib).toEqual({ o: "mine", w: [["speed", 4]], h: ["speed", "games"], m: ["speed"], d: true });
    expect(cleanSummary(base({ o: "mine", w: [["speed", 4]], h: ["speed"], m: [], d: true })).rib).toEqual({ o: "mine", w: [["speed", 4]], h: ["speed"] });
  });

  it("reads an unknown order as the site's", () => {
    expect(cleanSummary(base({ o: "loudest", w: [["speed", 1]], h: ["speed"] })).rib?.o).toBe("site");
  });
});

const onABoard = (id: string) => env.DB.prepare(
  `INSERT INTO lb_entries (user_id, board, period, wpm, raw, acc, consistency, ms, at, proof_key, seed) VALUES (?, 'time-60', 'all', 60, 60, 98, 80, 60000, ?, NULL, 1)`,
).bind(id, new Date().toISOString()).run();

describe("GET /ribbons/rarity", () => {
  it("counts each ribbon once for each public page that holds it, cached for an hour", async () => {
    const pages = [["speed", "games"], ["speed"], ["speed", "y2026", "speed"]];
    for (const h of pages) {
      const { h: who, u } = await signIn();
      await onABoard(u.id);
      const r = await call("PUT", "/me/public", who, { profileId: PROFILE, summary: base({ o: "rarest", w: h.map((id) => [id, 1]), h }) });
      expect(r.status).toBe(200);
    }
    /* A page of someone with no run on a board is not counted. */
    const { h: none } = await signIn();
    await call("PUT", "/me/public", none, { profileId: PROFILE, summary: base({ o: "rarest", w: [["games", 1]], h: ["games"] }) });
    /* A page without ribbons is not counted. */
    const { h: plain, u: p } = await signIn();
    await onABoard(p.id);
    await call("PUT", "/me/public", plain, { profileId: PROFILE, summary: base(undefined) });
    const res = await call("GET", "/ribbons/rarity", anonHeaders());
    expect(res.status).toBe(200);
    expect(res.headers.get("Cache-Control")).toBe("public, max-age=3600");
    expect(await res.json()).toEqual({ people: 3, held: { speed: 3, games: 1, y2026: 1 } });
  });
});
