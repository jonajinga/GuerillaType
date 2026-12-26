import { json } from "../http.js";
import { authenticate } from "../auth/session.js";
import { NO_STORE, limitClient, limitUser } from "../social/common.js";
import { normalizeInvite } from "../../../../src/assets/js/social/invites.js";
import type { Env } from "../env.js";

/* What a code is (release tba; plans/racing.md, section 3; migration 0129).

   One address, /d/<code>, stands behind every race and every competition,
   and the page there asks one thing:

     GET /codes/<code> -> { kind: "race", maker, board, state, cap, seats }
                       or { kind: "competition", ... }   (its own module)
                       or { kind: null }

   `kind` comes from play_codes; a race made before that table has no row
   there and is known by its open duel, as it always was. `maker` is the
   codename the maker shows, or null for one made with no account. `seats`
   is who is in it, as a seat's row shows them: codename, picture, rank,
   whether a guest, whether here, whether away. Never an account's id, and
   never a guest's hash.

   The same small answer, { kind: null }, for a code that has ended and
   for one that never was, so the route says nothing of what once existed.

   Blocks: a signed-in asker sees no seat of a person blocked either way,
   as the room itself hides the two from each other. A race lists its
   seats to whoever holds its code, which is what the code is for, unless
   its maker closed it to watching: then nobody outside it is shown who is
   in it, as nobody outside it can watch.

   Another kind adds itself to KINDS with a function of the same shape,
   and this file calls it by the row's kind. */

export type CodeRow = { code: string; kind: string; maker_id: string | null; guest: string | null; created_at: string; ends_at: string };
type KindAnswer = (env: Env, row: CodeRow, viewerId: string | null) => Promise<Record<string, unknown> | null>;
export const KINDS: Record<string, KindAnswer> = { race: raceAnswer };

const NONE = { kind: null };

/* A race's row, noted when its room is made. Quiet when the table is not
   there yet (between the migration and the deploy) or the row already is. */
export async function noteRaceCode(env: Env, code: string, makerId: string, endsAt: string): Promise<void> {
  await env.DB.prepare(`INSERT OR IGNORE INTO play_codes (code, kind, maker_id, guest, created_at, ends_at) VALUES (?, 'race', ?, NULL, ?, ?)`)
    .bind(code, makerId, new Date().toISOString(), endsAt).run().catch(() => {});
}

async function raceAnswer(env: Env, row: CodeRow, viewerId: string | null): Promise<Record<string, unknown> | null> {
  if (!env.RACE_ROOM) return null;
  const who = await env.RACE_ROOM.get(env.RACE_ROOM.idFromName(row.code)).who().catch(() => null);
  if (!who || !who.open) return null;
  let hidden = new Set<string>();
  const users = who.seats.map((s) => s.user).filter((u): u is string => !!u);
  if (viewerId && users.length) {
    const marks = users.map((_, i) => `?${i + 2}`).join(", ");
    const b = await env.DB.prepare(
      `SELECT user_id, blocked_id FROM blocks WHERE (user_id = ?1 AND blocked_id IN (${marks})) OR (blocked_id = ?1 AND user_id IN (${marks}))`,
    ).bind(viewerId, ...users).all<{ user_id: string; blocked_id: string }>().catch(() => ({ results: [] as { user_id: string; blocked_id: string }[] }));
    hidden = new Set((b.results ?? []).map((x) => (x.user_id === viewerId ? x.blocked_id : x.user_id)));
  }
  const maker = row.maker_id ? await env.DB.prepare(`SELECT handle FROM users WHERE id = ?`).bind(row.maker_id).first<{ handle: string }>().catch(() => null) : null;
  return {
    maker: maker && !(row.maker_id && hidden.has(row.maker_id)) ? maker.handle : null,
    board: who.board, state: who.state, cap: who.cap,
    /* A race its maker closed to watching shows its seats to nobody who
       is not in it, here as in the room: the page keeps its count. */
    seats: !who.watch ? [] : who.seats.filter((s) => !(s.user && hidden.has(s.user))).map((s) => ({ handle: s.handle, pic: s.pic, rank: s.rank, guest: s.guest, here: s.here, away: s.away })),
  };
}

/* A race's row serves only while its room is open, and open_duels keeps
   the race itself: the nightly sweep takes each one a day past ends_at,
   whoever made it. A competition's row is its own module's to keep. */
export async function sweepRaceCodes(env: Env): Promise<number> {
  try {
    const r = await env.DB.prepare(`DELETE FROM play_codes WHERE kind = 'race' AND ends_at < ?`).bind(new Date(Date.now() - 86_400_000).toISOString()).run();
    return r.meta?.changes ?? 0;
  } catch { return 0; }
}

/* GET /codes/<code> */
export async function route(request: Request, env: Env, ctx: ExecutionContext, pathname: string): Promise<Response | null> {
  const parts = pathname.split("/").filter(Boolean);
  if (parts[0] !== "codes" || parts.length !== 2 || request.method !== "GET") return null;
  const code = normalizeInvite(decodeURIComponent(parts[1]!));
  const out = (body: unknown) => json(body, request, env, { headers: NO_STORE });
  if (!code) return out(NONE);
  const viewer = await authenticate(request, env, ctx).catch(() => null);
  const viewerId = viewer ? viewer.user.id : null;
  /* The limit the open duel's own read has: by account signed in, by
     network signed out, so nobody tries codes by the thousand. */
  if (viewerId) await limitUser(env, viewerId); else await limitClient(env, request);
  let row = await env.DB.prepare(`SELECT code, kind, maker_id, guest, created_at, ends_at FROM play_codes WHERE code = ?`).bind(code).first<CodeRow>().catch(() => null);
  if (!row) {
    /* A race made before play_codes, or while it is not there yet. */
    const d = await env.DB.prepare(`SELECT code, maker_id, created_at, ends_at FROM open_duels WHERE code = ?`).bind(code).first<{ code: string; maker_id: string; created_at: string; ends_at: string }>().catch(() => null);
    if (!d) return out(NONE);
    row = { code: d.code, kind: "race", maker_id: d.maker_id, guest: null, created_at: d.created_at, ends_at: d.ends_at };
  }
  const answer = KINDS[row.kind];
  const more = answer ? await answer(env, row, viewerId).catch(() => null) : null;
  return out(more ? { kind: row.kind, ...more } : NONE);
}
