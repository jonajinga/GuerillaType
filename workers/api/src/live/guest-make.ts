import { HttpError, assertTrustedOrigin, json } from "../http.js";
import { b64url, nowIso } from "../crypto.js";
import { NO_STORE, limitClient, readJsonObject } from "../social/common.js";
import { ensureOpenDuels } from "../social/open-duels.js";
import { generateHandle } from "../auth/handle.js";
import { today } from "../help/limits.js";
import { networkKey } from "../guests/rules.js";
import { checkPerson } from "../person-check.js";
import { randomInvite } from "../../../../src/assets/js/social/invites.js";
import { GUEST_TOKEN_MS, SEATS_GROUP } from "./limits.js";
import { guestMark, readGuest, signGuest, type GuestToken } from "./guest-token.js";
import type { Env } from "../env.js";

/* A race made with no account (plans/racing.md, section 3).

     POST /live/guest-make { token? } -> { code, token, handle, expiresAt }

   The race is a group race of up to eight seats on 25 words, open at
   once, as Make a race gives a person signed in. There is no open duel
   behind it: its row in play_codes is the whole of what is kept, the
   code and a scrambled mark of the visit's token (guest-token.ts), with
   no account, no address, and no codename. The row ends with the token,
   two hours on, and the nightly sweep takes it a day later (codes.ts).

   The limit: FREE a day from one network, counted in help_counts by the
   network's hashed key, as every visitor's limit is (guests/rules.ts).
   Past that each race asks the contact form's check first, and past MOST
   nothing more is made that day. Where the check has no secret, FREE is
   the whole of it. */

export const GUEST_MAKE_FREE = 10;
export const GUEST_MAKE_MOST = 60;
const KIND = "guest_make";
const BOARD = "words-25";

type Of = { maker_id: string | null; board: string; ends_at: string };

/* What a race's code names: its open duel, or a visitor's row. */
export async function raceOf(env: Env, code: string): Promise<Of | null> {
  await ensureOpenDuels(env);
  const d = await env.DB.prepare(`SELECT maker_id, board, ends_at FROM open_duels WHERE code = ?`).bind(code).first<Of>();
  if (d) return d;
  const g = await env.DB.prepare(`SELECT ends_at FROM play_codes WHERE code = ? AND kind = 'race' AND maker_id IS NULL AND guest IS NOT NULL AND ends_at > ?`)
    .bind(code, nowIso()).first<{ ends_at: string }>().catch(() => null);
  return g ? { maker_id: null, board: BOARD, ends_at: g.ends_at } : null;
}

/* Whether this token made this race: the row's mark is the token's. */
export async function guestMade(env: Env, code: string, token: unknown): Promise<boolean> {
  const g = await readGuest(env, token, code);
  if (!g) return false;
  const row = await env.DB.prepare(`SELECT guest FROM play_codes WHERE code = ? AND kind = 'race' AND maker_id IS NULL`).bind(code).first<{ guest: string | null }>().catch(() => null);
  return !!row && !!row.guest && row.guest === (await guestMark(g.id));
}

export async function guestMake(request: Request, env: Env): Promise<Response> {
  assertTrustedOrigin(request, env);
  await limitClient(env, request);
  const body = await readJsonObject(request, 8192, "That is too much to send.");
  if (Object.keys(body).some((k) => k !== "token")) throw new HttpError(400, "bad_request", "That is not a race.");
  const day = today();
  const who = await networkKey(KIND, request.headers.get("CF-Connecting-IP"));
  const n = (await env.DB.prepare(`SELECT n FROM help_counts WHERE day = ? AND who = ? AND kind = ?`).bind(day, who, KIND).first<{ n: number }>())?.n ?? 0;
  const over = () => new HttpError(429, "guest_limit", "No more races can be made from this network today without an account. Sign in to make one.");
  if (n >= GUEST_MAKE_MOST) throw over();
  if (n >= GUEST_MAKE_FREE) {
    if (!env.TURNSTILE_SECRET) throw over();
    if (typeof body.token !== "string" || !body.token) throw new HttpError(403, "challenge", "There is one quick check first.");
    await checkPerson(env, body.token, "The check that you are a person did not finish. Wait a moment, then press Make a race again.",
      "The check that you are a person could not be reached. Try again shortly.");
  }
  const exp = Date.now() + GUEST_TOKEN_MS;
  const ends = new Date(exp).toISOString();
  const id = b64url(crypto.getRandomValues(new Uint8Array(9)));
  const mark = await guestMark(id);
  await ensureOpenDuels(env);
  for (let i = 0; i < 5; i++) {
    const code = randomInvite();
    /* A code is one thing: never an open duel's, and never a row's. */
    if (await env.DB.prepare(`SELECT 1 FROM open_duels WHERE code = ?`).bind(code).first()) continue;
    try {
      await env.DB.prepare(`INSERT INTO play_codes (code, kind, maker_id, guest, created_at, ends_at) VALUES (?, 'race', NULL, ?, ?, ?)`).bind(code, mark, nowIso(), ends).run();
    } catch { continue; }
    const made = await env.RACE_ROOM!.get(env.RACE_ROOM!.idFromName(code)).open({ code, kind: "group", cap: SEATS_GROUP, board: BOARD, maker: "g:" + id, watch: true });
    if (!made.ok) { await env.DB.prepare(`DELETE FROM play_codes WHERE code = ?`).bind(code).run(); continue; }
    await env.DB.prepare(`INSERT INTO help_counts (day, who, kind, n) VALUES (?1, ?2, ?3, 1) ON CONFLICT (day, who, kind) DO UPDATE SET n = n + 1`).bind(day, who, KIND).run();
    const g: GuestToken = { r: code, id, h: generateHandle(), exp };
    return json({ code, token: await signGuest(env, g), handle: g.h, expiresAt: ends }, request, env, { headers: NO_STORE });
  }
  throw new HttpError(503, "busy", "The race could not be made. Try again.");
}
