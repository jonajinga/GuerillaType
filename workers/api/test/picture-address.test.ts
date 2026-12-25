import { env } from "cloudflare:test";
import { beforeEach, describe, expect, it } from "vitest";
import { anonHeaders, call, clearAll, signIn } from "./social-helpers.js";
import { outfitSvg } from "../../../lib/og/outfit.js";
import { markSvg } from "../../../lib/og/picture.js";

/* A person's picture at an address of its own (src/profile/picture.ts;
   plans/avatar-engine.md, 2.6): the picture a public profile shows, with
   what it wears and holds, as one SVG; nothing for anybody else. */

beforeEach(clearAll);

const PROFILE = "11111111-2222-4333-8444-555555555555";
type Who = Awaited<ReturnType<typeof signIn>>;
const now = () => new Date().toISOString();
const publish = (w: Who, summary: Record<string, unknown> = {}) => call("PUT", "/me/public", w.h, { profileId: PROFILE, summary: { streakDays: 1, bests: {}, achievements: 0, activity: {}, ...summary } });
const setPic = (w: Who, pic: string) => call("PUT", "/me/picture", w.h, { pic });
const setWorn = (w: Who, worn: unknown) => call("PUT", "/me/worn", w.h, { worn });
const hold = (w: Who, ...items: string[]) => env.DB.batch(items.map((i) =>
  env.DB.prepare("INSERT INTO trade_holdings (user_id, item, serial, got_at, how) VALUES (?, ?, NULL, ?, 'buy')").bind(w.u.id, i, now())));
const get = (handle: string, query = "", headers: Record<string, string> = {}) => call("GET", `/u/${handle}/picture.svg${query}`, { ...anonHeaders(), ...headers });
/* A drawing with its inner ids numbered by where they first stand. */
const settled = (svg: string) => {
  const seen = new Map<string, string>();
  for (const m of svg.matchAll(/\bid="([^"]+)"/g)) if (!seen.has(m[1]!)) seen.set(m[1]!, `i${seen.size}`);
  const ids = [...seen.keys()].sort((a, b) => b.length - a.length).map((s) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  return ids.length ? svg.replace(new RegExp(`(\\bid="|url\\(#|href="#)(${ids.join("|")})(?=["')])`, "g"), (_, pre, id) => pre + seen.get(id)) : svg;
};

describe("a picture at an address", () => {
  it("is the public profile's picture, drawn as the site draws it, in the light theme's ink on its own paper", async () => {
    const a = await signIn();
    await setPic(a, "m:head:grin:teal:chimpanzee");
    await publish(a);
    const r = await get(a.u.handle);
    expect(r.status).toBe(200);
    expect(r.headers.get("Content-Type")).toBe("image/svg+xml; charset=utf-8");
    expect(r.headers.get("X-Content-Type-Options")).toBe("nosniff");
    expect(r.headers.get("Content-Security-Policy")).toContain("default-src 'none'");
    expect(r.headers.get("Cache-Control")).toBe("public, max-age=300");
    const svg = await r.text();
    expect(svg.startsWith("<svg ") && svg.endsWith("</svg>")).toBe(true);
    expect(settled(svg)).toBe(settled(markSvg({ cut: "head", face: "grin", band: "teal", who: "chimpanzee", size: 256, ink: "#111111", paper: "#ffffff", label: a.u.handle })));
    expect(svg).not.toMatch(/<script|on\w+=|javascript:|var\(--pic-/i);
    expect(svg).toContain(`aria-label="${a.u.handle}"`);
  });

  it("wears what the account wears and holds, and nothing it does not hold", async () => {
    const a = await signIn();
    await setPic(a, "m:head:calm:red");
    await publish(a);
    await setWorn(a, ["head-cap", "frame-rope"]);
    const bare = await (await get(a.u.handle)).text();
    expect(bare).not.toContain("data-gear=");
    await hold(a, "head-cap");
    const one = await (await get(a.u.handle)).text();
    expect(settled(one)).toBe(settled(outfitSvg({ cut: "head", face: "calm", band: "red", worn: ["head-cap"], size: 256, ink: "#111111", paper: "#ffffff", label: a.u.handle })));
    expect(one).toContain('data-gear="head-cap"');
    expect(one).not.toContain('data-gear="frame-rope"');
    /* Show what I wear, off: the browser sends an empty list. */
    await setWorn(a, []);
    expect(await (await get(a.u.handle)).text()).not.toContain("data-gear=");
  });

  it("is nothing for a profile that is off, a handle that is nobody's, No picture, or a picture that is not a drawing, and the four are alike", async () => {
    const a = await signIn(), b = await signIn(), c = await signIn();
    await setPic(a, "m:head:grin:teal");
    const off = await get(a.u.handle);
    const nobody = await get("NoSuchPerson123");
    expect(off.status).toBe(404);
    expect(nobody.status).toBe(404);
    expect(await off.text()).toBe(await nobody.text());
    await publish(b);
    await setPic(b, "");
    expect((await get(b.u.handle)).status).toBe(404);
    await publish(c);
    await setPic(c, "bg:cover:moby-dick");
    expect((await get(c.u.handle)).status).toBe(404);
    for (const bad of ["a b", "..", "x".repeat(80), "%3Csvg%3E"]) expect((await get(bad)).status).toBe(404);
    /* On, then off again: it stops at once. */
    await publish(a);
    expect((await get(a.u.handle)).status).toBe(200);
    await call("DELETE", "/me/public", a.h);
    expect((await get(a.u.handle)).status).toBe(404);
  });

  it("takes the dark theme and a size, and keeps both within bounds", async () => {
    const a = await signIn();
    await setPic(a, "m:head:proud:gold:orangutan");
    await publish(a);
    const dark = await (await get(a.u.handle, "?theme=dark&size=64")).text();
    expect(settled(dark)).toBe(settled(markSvg({ cut: "head", face: "proud", band: "gold", who: "orangutan", size: 64, ink: "#ececec", paper: "#111111", label: a.u.handle })));
    expect(await (await get(a.u.handle, "?size=99999")).text()).toContain('width="512"');
    for (const q of ["?size=3", "?size=abc", "?size=-40", "?theme=neon"]) {
      const s = await (await get(a.u.handle, q)).text();
      expect(s).toContain('width="256"');
      expect(s).toContain("#111111");
    }
  });

  it("carries a tag made from the look: an address that names it is kept for a year, and the tag changes when the look does", async () => {
    const a = await signIn();
    await setPic(a, "m:head:grin:teal");
    await publish(a);
    const first = await get(a.u.handle);
    const tag = first.headers.get("X-Picture-Tag")!;
    expect(tag).toMatch(/^[0-9a-f]{16}$/);
    expect(first.headers.get("ETag")).toBe(`"${tag}"`);
    const named = await get(a.u.handle, `?v=${tag}`);
    expect(named.headers.get("Cache-Control")).toBe("public, max-age=31536000, immutable");
    expect((await get(a.u.handle, "?v=0000000000000000")).headers.get("Cache-Control")).toBe("public, max-age=300");
    const again = await get(a.u.handle, "", { "If-None-Match": `"${tag}"` });
    expect(again.status).toBe(304);
    expect(await again.text()).toBe("");
    await setPic(a, "m:head:wink:teal");
    const next = await get(a.u.handle, "", { "If-None-Match": `"${tag}"` });
    expect(next.status).toBe(200);
    expect(next.headers.get("X-Picture-Tag")).not.toBe(tag);
    expect((await get(a.u.handle, "?theme=dark")).headers.get("X-Picture-Tag")).not.toBe(next.headers.get("X-Picture-Tag"));
  });

  it("shows the page's own picture for an account whose browser has sent none", async () => {
    const a = await signIn();
    await publish(a, { pic: "m:head:sleepy:pink:female" });
    const svg = await (await get(a.u.handle)).text();
    expect(settled(svg)).toBe(settled(markSvg({ cut: "head", face: "sleepy", band: "pink", who: "female", size: 256, ink: "#111111", paper: "#ffffff", label: a.u.handle })));
  });
});
