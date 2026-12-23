import { assertTrustedOrigin, HttpError, json } from "../http.js";
import { authenticate } from "../auth/session.js";
import { requireOwner } from "../messages/routes.js";
import { boardHeaders, cleanPicture, limitClient, NO_STORE, readJsonObject, userIdByHandle } from "./common.js";
import { cleanSummary, onlyHeld } from "../profile/routes.js";
import { loadPartnerKeyboards } from "./partner-keyboards.js";
import type { Env } from "../env.js";

/* The shelf: keyboards made by people here, chosen by the desk (migration
   0124; plans/keyboards-free.md, release 9).

   - GET /keyboards/shelf -> { keyboards: [{ handle, pic, layout, build }] },
     newest first, at most SHELF_SHOWN. Anyone may read it. Someone signed in is
     never shown a person either of them has blocked.
   - GET /desk/keyboard-shelf -> { shelf: [{ handle, at, shown }] }
   - POST /desk/keyboard-shelf { handle } and
     POST /desk/keyboard-shelf/remove { handle } -> the same list.
     The desk's three answer the owner alone, 404 to anyone else.

   The table holds who, and never what. The keyboard is read from the person's
   public page each time (cleanSummary, onlyHeld), so it is on the shelf only
   while the page is on with Show my keyboard and Show it on the shelf, and it is
   what they type on now. A board set out key by key that two or more people
   reported is left out until the desk has looked (onlyHeld). */

export const SHELF_SHOWN = 24, SHELF_MAX = 200;
const isMissing = (e: unknown) => /no such table/i.test(String((e as Error)?.message ?? e));
type Row = { id: string; handle: string; pic: string | null; summary: string | null; at: string };

async function shownBuild(env: Env, row: Row) {
  if (!row.summary) return null;
  let s; try { s = cleanSummary(JSON.parse(row.summary)); } catch { return null; }
  if (!s.show?.keyboard || !s.show?.shelf || !s.build) return null;
  const free = !!s.build.free;
  s = await onlyHeld(env, row.id, s);
  /* A keyboard whose own board is held back is not on the shelf without it. */
  if (!s.build || (free && !s.build.free)) return null;
  return { handle: row.handle, pic: (row.pic === "" ? null : cleanPicture(row.pic)) ?? s.pic ?? null, layout: s.fav?.layout ?? "qwerty", build: s.build };
}

export async function list(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  await limitClient(env, request);
  const me = await authenticate(request, env, ctx).catch(() => null), viewer = me?.user.id ?? "";
  let rows: Row[] = [];
  try {
    rows = (await env.DB.prepare(
      `SELECT u.id, u.handle, u.pic, p.summary, k.at FROM keyboard_shelf k
         JOIN users u ON u.id = k.user_id JOIN public_profiles p ON p.user_id = k.user_id
        WHERE NOT EXISTS (SELECT 1 FROM blocks b WHERE (b.user_id = ?1 AND b.blocked_id = u.id) OR (b.user_id = u.id AND b.blocked_id = ?1))
        ORDER BY k.at DESC LIMIT ?2`,
    ).bind(viewer, SHELF_SHOWN * 2).all<Row>()).results ?? [];
  } catch (e) { if (!isMissing(e)) throw e; }
  if (rows.length) await loadPartnerKeyboards(env);
  const keyboards = (await Promise.all(rows.map((r) => shownBuild(env, r)))).filter((x) => x !== null).slice(0, SHELF_SHOWN);
  return json({ keyboards }, request, env, { headers: boardHeaders(!!viewer) });
}

export async function deskList(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  await requireOwner(request, env, ctx);
  let rows: Row[] = [];
  try {
    rows = (await env.DB.prepare(
      `SELECT u.id, u.handle, u.pic, p.summary, k.at FROM keyboard_shelf k
         JOIN users u ON u.id = k.user_id LEFT JOIN public_profiles p ON p.user_id = k.user_id
        ORDER BY k.at DESC LIMIT ?`,
    ).bind(SHELF_MAX).all<Row>()).results ?? [];
  } catch (e) { if (!isMissing(e)) throw e; }
  if (rows.length) await loadPartnerKeyboards(env);
  const shelf = await Promise.all(rows.map(async (r) => ({ handle: r.handle, at: r.at, shown: !!(await shownBuild(env, r)) })));
  return json({ shelf }, request, env, { headers: NO_STORE });
}

async function change(request: Request, env: Env, ctx: ExecutionContext, put: boolean): Promise<Response> {
  assertTrustedOrigin(request, env);
  await requireOwner(request, env, ctx);
  const { handle } = await readJsonObject(request, 512, "That is too long.");
  const id = typeof handle === "string" ? await userIdByHandle(env, handle.trim()) : null;
  if (!id) throw new HttpError(404, "no_such_handle", "No account has that codename. Check it and try again.");
  try {
    if (!put) await env.DB.prepare(`DELETE FROM keyboard_shelf WHERE user_id = ?`).bind(id).run();
    else {
      const n = await env.DB.prepare(`SELECT COUNT(*) AS n FROM keyboard_shelf`).first<{ n: number }>();
      if ((n?.n ?? 0) >= SHELF_MAX) throw new HttpError(409, "full", `The shelf holds ${SHELF_MAX} keyboards. Take one off first.`);
      await env.DB.prepare(`INSERT INTO keyboard_shelf (user_id, at) VALUES (?, ?) ON CONFLICT (user_id) DO UPDATE SET at = excluded.at`).bind(id, new Date().toISOString()).run();
    }
  } catch (e) {
    if (isMissing(e)) throw new HttpError(503, "not_ready", "The shelf is not ready yet. Try again later.");
    throw e;
  }
  return deskList(request, env, ctx);
}
export const deskPut = (request: Request, env: Env, ctx: ExecutionContext) => change(request, env, ctx, true);
export const deskRemove = (request: Request, env: Env, ctx: ExecutionContext) => change(request, env, ctx, false);
