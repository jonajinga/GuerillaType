/* IndexNow (src/indexnow.ts): which addresses go, and when. Every test
   passes its own fetch, so nothing here reaches the network. */
import { env } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import { INDEXNOW_ENDPOINT, runIndexNow } from "../src/indexnow.js";
import type { Env } from "../src/env.js";

const KEY = "fb970bd0f0f94a44821e792898b280a9";
const on = { ...env, INDEXNOW_ON: "1", INDEXNOW_DAILY: "10000" } as Env;
const NOW = new Date("2026-12-16T12:17:00Z");

type Page = { h: string; m: string };
function fakeFetch(list: { built: string; fresh: boolean; pages: Record<string, Page> }, status = 200) {
  const posts: any[] = [];
  const f = async (input: RequestInfo, init?: RequestInit) => {
    const url = String(input);
    if (url === "https://guerillatype.com/indexnow/pages.json") return Response.json({ ...list, key: KEY });
    if (url === INDEXNOW_ENDPOINT) {
      posts.push(JSON.parse(String(init?.body)));
      return new Response(null, { status });
    }
    return new Response("unexpected", { status: 500 });
  };
  return { f, posts };
}

beforeEach(async () => {
  await env.DB.prepare("DROP TABLE IF EXISTS indexnow_state").run();
});

describe("IndexNow", () => {
  it("sends nothing while switched off", async () => {
    const { f, posts } = fakeFetch({ built: "2026-12-16T10:00:00Z", fresh: true, pages: { "/": { h: "a", m: "2026-12-16T10:00:00Z" } } });
    expect(await runIndexNow({ ...on, INDEXNOW_ON: "0" } as Env, NOW, f)).toMatchObject({ sent: 0, skipped: "off" });
    expect(posts).toHaveLength(0);
  });

  it("announces every address on its first run, then only what changed", async () => {
    const first = fakeFetch({
      built: "2026-12-16T10:00:00Z",
      fresh: true,
      pages: { "/": { h: "a", m: "2026-12-16T10:00:00Z" }, "/about/": { h: "b", m: "2026-12-16T10:00:00Z" } },
    });
    expect(await runIndexNow(on, NOW, first.f)).toMatchObject({ sent: 2, status: 200 });
    expect(first.posts[0]).toEqual({
      host: "guerillatype.com",
      key: KEY,
      keyLocation: `https://guerillatype.com/${KEY}.txt`,
      urlList: ["https://guerillatype.com/", "https://guerillatype.com/about/"],
    });

    const same = fakeFetch({
      built: "2026-12-16T11:00:00Z",
      fresh: false,
      pages: { "/": { h: "a", m: "2026-12-16T10:00:00Z" }, "/about/": { h: "b", m: "2026-12-16T10:00:00Z" } },
    });
    expect(await runIndexNow(on, NOW, same.f)).toMatchObject({ sent: 0, skipped: "nothing changed" });

    const one = fakeFetch({
      built: "2026-12-16T12:00:00Z",
      fresh: false,
      pages: { "/": { h: "a", m: "2026-12-16T10:00:00Z" }, "/about/": { h: "c", m: "2026-12-16T12:00:00Z" } },
    });
    expect(await runIndexNow(on, NOW, one.f)).toMatchObject({ sent: 1 });
    expect(one.posts[0].urlList).toEqual(["https://guerillatype.com/about/"]);
  });

  it("a fresh list after the first run moves on and sends nothing", async () => {
    const first = fakeFetch({ built: "2026-12-16T10:00:00Z", fresh: true, pages: { "/": { h: "a", m: "2026-12-16T10:00:00Z" } } });
    await runIndexNow(on, NOW, first.f);
    const fresh = fakeFetch({ built: "2026-12-16T12:00:00Z", fresh: true, pages: { "/": { h: "z", m: "2026-12-16T12:00:00Z" } } });
    expect(await runIndexNow(on, NOW, fresh.f)).toMatchObject({ sent: 0, skipped: "fresh list" });
    expect(fresh.posts).toHaveLength(0);
    const after = fakeFetch({ built: "2026-12-16T12:00:00Z", fresh: false, pages: { "/": { h: "z", m: "2026-12-16T12:00:00Z" } } });
    expect(await runIndexNow(on, NOW, after.f)).toMatchObject({ sent: 0, skipped: "nothing changed" });
  });

  it("keeps to the daily limit and sends the rest the next day", async () => {
    const pages: Record<string, Page> = {};
    for (let i = 0; i < 5; i++) pages[`/p${i}/`] = { h: String(i), m: `2026-12-16T10:0${i}:00Z` };
    const small = { ...on, INDEXNOW_DAILY: "3" } as Env;
    const a = fakeFetch({ built: "2026-12-16T10:05:00Z", fresh: false, pages });
    expect(await runIndexNow(small, NOW, a.f)).toMatchObject({ sent: 3 });
    expect(await runIndexNow(small, NOW, a.f)).toMatchObject({ sent: 0, skipped: "daily limit" });
    const b = fakeFetch({ built: "2026-12-16T10:05:00Z", fresh: false, pages });
    expect(await runIndexNow(small, new Date("2026-12-17T00:17:00Z"), b.f)).toMatchObject({ sent: 2 });
    expect(b.posts[0].urlList).toEqual(["https://guerillatype.com/p3/", "https://guerillatype.com/p4/"]);
  });

  it("a refused request sends nothing and is tried again", async () => {
    const pages = { "/": { h: "a", m: "2026-12-16T10:00:00Z" } };
    const refused = fakeFetch({ built: "2026-12-16T10:00:00Z", fresh: true, pages }, 429);
    expect(await runIndexNow(on, NOW, refused.f)).toMatchObject({ sent: 0, status: 429, skipped: "refused" });
    const ok = fakeFetch({ built: "2026-12-16T10:00:00Z", fresh: true, pages }, 202);
    expect(await runIndexNow(on, NOW, ok.f)).toMatchObject({ sent: 1, status: 202 });
  });
});
