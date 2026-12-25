import { HttpError } from "../http.js";
import { HANDLE_RE, cleanPicture, limitClient } from "../social/common.js";
import { wornByHandle } from "../social/worn.js";
import { cleanSummary } from "./routes.js";
import { drawLook, lookId } from "../../../../lib/og/look.js";
import { DEPOT_ART } from "../../../../lib/og/depot-art.js";
import type { Env } from "../env.js";

/* A person's picture at an address of its own (plans/avatar-engine.md,
   2.6; the owner, December 13 and 25, 2026).

     GET /u/:handle/picture.svg[?theme=dark][&size=N][&v=<tag>]

   The picture a public profile shows, with what it wears, as one SVG:
   for a forum's signature, a stream's overlay, or a group chat. It is
   drawn by the site's own one call (lib/og/look.js), the same drawing
   the pages make, a few hundredths of a millisecond of work.

   Who is shown. Exactly who GET /u/:handle shows: an account whose
   public profile is on. Any other handle, a handle that is nobody's,
   and a person who chose No picture all answer 404, and the three
   cannot be told apart. What is worn shows only while Show what I wear
   is on and the account holds the thing (social/worn.ts). A child's
   place has no account and no public profile, so nothing of one is ever
   here. A background picture or a book's cover is not drawn here yet:
   404, as for none.

   The theme. A picture inside an <img> cannot follow the site's theme,
   so it is drawn on its own paper disc in fixed ink: the light theme's,
   or the dark one's with ?theme=dark. A country flag is not drawn: its
   cloth is a file of its own, which an <img> may not load.

   Caching. The answer carries a tag made from the look. An address that
   names the tag (?v=) may be kept for a year, since a new look has a new
   tag; any other is kept for five minutes. Cloudflare keeps none at its
   edge (social/common.ts, cacheHeaders), so a profile turned off stops
   being answered at once; a browser that already has the picture keeps
   its copy, as it would any picture it has seen.

   Three queries at most: the account and its page, and what it wears. */

const INK = { light: ["#111111", "#ffffff"], dark: ["#ececec", "#111111"] } as const;
const notFound = () => new HttpError(404, "not_found", "No such picture.");
const hex = (buf: ArrayBuffer) => [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, "0")).join("");

export async function getPicture(request: Request, env: Env, handle: string): Promise<Response> {
  await limitClient(env, request);
  if (!HANDLE_RE.test(handle)) throw notFound();
  const row = await env.DB.prepare(
    `SELECT u.handle, u.pic, p.summary FROM users u JOIN public_profiles p ON p.user_id = u.id WHERE u.handle = ?`,
  ).bind(handle).first<{ handle: string; pic: string | null; summary: string }>();
  if (!row) throw notFound();
  let fromPage: string | null = null;
  try { fromPage = cleanSummary(JSON.parse(row.summary)).pic ?? null; } catch { fromPage = null; }
  /* The account's own picture first, then the page's, as GET /u/:handle has it. */
  const pic = (row.pic === "" ? null : cleanPicture(row.pic)) ?? fromPage;
  if (!pic || !pic.startsWith("m:")) throw notFound();
  const worn = (await wornByHandle(env, [row.handle]).catch(() => null))?.get(row.handle) ?? [];

  const q = new URL(request.url).searchParams;
  const theme = q.get("theme") === "dark" ? "dark" : "light";
  const asked = Number(q.get("size"));
  const size = Number.isFinite(asked) && asked >= 16 ? Math.min(512, Math.round(asked)) : 256;
  const look = lookId({ pic, worn });
  const tag = hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(`${look}|${theme}|${size}`))).slice(0, 16);
  const etag = `"${tag}"`;
  const headers: Record<string, string> = {
    "Content-Type": "image/svg+xml; charset=utf-8",
    "Cache-Control": q.get("v") === tag ? "public, max-age=31536000, immutable" : "public, max-age=300",
    "ETag": etag,
    "X-Content-Type-Options": "nosniff",
    "Content-Security-Policy": "default-src 'none'; style-src 'unsafe-inline'",
    "Cross-Origin-Resource-Policy": "cross-origin",
    "X-Picture-Tag": tag,
  };
  if (request.headers.get("If-None-Match") === etag) return new Response(null, { status: 304, headers });
  const [ink, paper] = INK[theme];
  const drawn = drawLook((id: string) => (DEPOT_ART as Record<string, unknown>)[id], look, { size, ink, paper, label: row.handle, seed: "a" });
  if (!drawn) throw notFound();
  return new Response(drawn.svg, { status: 200, headers });
}
