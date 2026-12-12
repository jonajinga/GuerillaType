import { HttpError, assertTrustedOrigin, credentialedOrigins, json } from "../http.js";
import { authenticate, requireUser } from "../auth/session.js";
import { DAY_MS, b64url, hmacSha256, isoIn, nowIso, timingSafeEqual, b64urlText, textFromB64url } from "../crypto.js";
import { NO_STORE, limitClient, limitUser, readJsonObject } from "../social/common.js";
import { blockedEitherWay } from "../social/inbox.js";
import { pictureFor } from "../social/pictures.js";
import { ranksByHandle } from "../social/ranks.js";
import { ensureOpenDuels } from "../social/open-duels.js";
import { isDuelBoard } from "../social/duels.js";
import { MAX_LOG_CHARS, checkedRun } from "../social/replay.js";
import { generateHandle } from "../auth/handle.js";
import { normalizeInvite } from "../../../../src/assets/js/social/invites.js";
import { KINDS } from "../../../../src/assets/js/live/messages.js";
import type { Env } from "../env.js";
import { GUEST_TOKEN_MS, KEEP_DAYS, guestWho, liveCaps, liveOn, seatsFor, spendDaily } from "./limits.js";

/* Live races: the routes (plans/duels-and-live-races.md, B13), all under
   /live/. Nothing here is seen by a visitor yet (release 502, L1).

     POST /live/race { code, kind, seats } -> { code, kind, seats, board }
       Makes the room for a duel's code. Signed in, and only the duel's
       maker. Spends one of the day's rooms.
     GET  /live/race/<code> (a socket) -> the room
       The Worker reads the session, or checks a guest's token (?g=),
       refuses a pair one of whom blocked the other, and passes the socket
       on with the person's number, codename, picture and rank in headers
       a browser cannot set.
     GET  /live/race/<code> -> { open, kind, state, seats, cap, here, watching }
       The public facts for the page.
     POST /live/race/<code>/run { log, g? } -> { ok, wpm, acc, ms }
       The Worker replays the log (checkedRun), then tells the room the
       result in one call. The replay runs here and not in the room, so the
       room's work on each message stays tiny.
     POST /live/guest { code } -> { token, handle, expiresAt }
       A codename and a signed token for a signed-out visit, good for two
       hours, for one room.

   While LIVE_ON is not "1" every one of these answers as an unknown route
   does (B17): `route` returns null and index.ts falls through to its 404. */

const ID_PREFIX = "/live/";
const MAX_BODY = 1024;

const notOpen = () => new HttpError(404, "not_open", "This race is not open.");
const roomOf = (env: Env, code: string) => env.RACE_ROOM!.get(env.RACE_ROOM!.idFromName(code));

function assertSocketOrigin(request: Request, env: Env) {
  if (request.headers.get("Upgrade") !== "websocket") throw new HttpError(426, "upgrade_required", "This address takes a socket.");
  const origin = request.headers.get("Origin");
  if (!origin || !credentialedOrigins(env).includes(origin)) throw new HttpError(403, "forbidden_origin", "Request origin is not allowed.");
}

/* ------------------------------------------------------- a guest's token */

type GuestToken = { r: string; id: string; h: string; exp: number };

async function signGuest(env: Env, g: GuestToken): Promise<string> {
  const body = b64urlText(JSON.stringify(g));
  return `${body}.${await hmacSha256(env.STATE_SECRET, "live-guest:" + body)}`;
}

/* The token's contents, or null: signed by this service, for this room,
   not past its two hours. */
async function readGuest(env: Env, token: unknown, code: string): Promise<GuestToken | null> {
  if (typeof token !== "string" || token.length > 400) return null;
  const [body, sig] = token.split(".");
  if (!body || !sig) return null;
  if (!timingSafeEqual(sig, await hmacSha256(env.STATE_SECRET, "live-guest:" + body))) return null;
  try {
    const g = JSON.parse(textFromB64url(body)) as GuestToken;
    if (g.r !== code || typeof g.id !== "string" || typeof g.h !== "string" || typeof g.exp !== "number" || g.exp < Date.now()) return null;
    return g;
  } catch { return null; }
}

/* Who is asking: a session, or a guest's token for this room. */
type Who = { key: string; user: string; handle: string; guest: boolean };
async function whoIs(env: Env, request: Request, ctx: ExecutionContext, code: string, guestToken: unknown): Promise<Who | null> {
  const s = await authenticate(request, env, ctx);
  if (s) return { key: "u:" + s.user.id, user: s.user.id, handle: s.user.handle, guest: false };
  const g = await readGuest(env, guestToken, code);
  return g ? { key: "g:" + g.id, user: "", handle: g.h, guest: true } : null;
}

/* The duel a code names, for its board and its maker. */
async function duelOf(env: Env, code: string): Promise<{ maker_id: string; board: string; ends_at: string } | null> {
  await ensureOpenDuels(env);
  return env.DB.prepare(`SELECT maker_id, board, ends_at FROM open_duels WHERE code = ?`).bind(code).first();
}

const cleanCode = (raw: unknown): string => {
  const c = typeof raw === "string" ? normalizeInvite(raw) : null;
  if (!c) throw notOpen();
  return c;
};

/* ------------------------------------------------------------ the routes */

/* POST /live/race */
async function make(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const body = await readJsonObject(request, MAX_BODY, "That is too much to send.");
  if (Object.keys(body).some((k) => !["code", "kind", "seats"].includes(k))) throw new HttpError(400, "bad_request", "That is not a race.");
  const code = cleanCode(body.code);
  const kind = body.kind;
  if (typeof kind !== "string" || !(KINDS as readonly string[]).includes(kind)) throw new HttpError(400, "bad_kind", "A race is a duel or a group race.");
  const lim = seatsFor(kind);
  const seats = body.seats;
  if (typeof seats !== "number" || !Number.isInteger(seats) || seats < lim.min || seats > lim.max) {
    throw new HttpError(400, "bad_seats", kind === "duel" ? "A duel has two seats." : `A group race has ${lim.min} to ${lim.max} seats.`);
  }
  const duel = await duelOf(env, code);
  if (!duel || duel.maker_id !== user.id || duel.ends_at <= nowIso() || !isDuelBoard(duel.board)) throw notOpen();
  const room = roomOf(env, code);
  const there = await room.facts();
  if (!there.open) {
    /* A room that finished is the same room; Race again keeps it. A new
       one costs one of the day's rooms. */
    await spendDaily(env, "u:" + user.id, "live_room", liveCaps(env).rooms, `You can open ${liveCaps(env).rooms} live races a day. Try again tomorrow, or use the recorded duel.`);
  }
  const made = await room.open({ code, kind: kind as "duel" | "group", cap: seats, board: duel.board, maker: "u:" + user.id });
  if (!made.ok) throw notOpen();
  return json({ code, kind, seats: there.open ? there.cap : seats, board: duel.board }, request, env, { headers: NO_STORE });
}

/* GET /live/race/<code> with Upgrade: the socket. */
async function socket(request: Request, env: Env, ctx: ExecutionContext, rawCode: string): Promise<Response> {
  assertSocketOrigin(request, env);
  await limitClient(env, request);
  const code = cleanCode(rawCode);
  const who = await whoIs(env, request, ctx, code, new URL(request.url).searchParams.get("g"));
  if (!who) throw new HttpError(401, "unauthenticated", "Sign in, or join from the race's link.");
  const duel = await duelOf(env, code);
  if (!duel) throw notOpen();
  /* A person blocked by the room's maker is told the race is not open. */
  if (who.user && who.user !== duel.maker_id && (await blockedEitherWay(env, who.user, duel.maker_id))) throw notOpen();
  let pic: string | null = null;
  let rank: number | null = null;
  if (who.user) {
    pic = await pictureFor(env, who.user, who.handle);
    rank = (await ranksByHandle(env, [who.handle])).get(who.handle) ?? null;
  }
  const h = new Headers({ Upgrade: "websocket" });
  const set = (k: string, v: string) => h.set(k, encodeURIComponent(v));
  set("X-Live-Key", who.key); set("X-Live-User", who.user); set("X-Live-Handle", who.handle);
  set("X-Live-Pic", pic ?? ""); set("X-Live-Rank", rank ? String(rank) : ""); h.set("X-Live-Guest", who.guest ? "1" : "0");
  for (const k of ["Sec-WebSocket-Key", "Sec-WebSocket-Version", "Sec-WebSocket-Extensions", "Sec-WebSocket-Protocol"]) {
    const v = request.headers.get(k);
    if (v) h.set(k, v);
  }
  return roomOf(env, code).fetch(new Request("https://live.internal/room", { headers: h }));
}

/* GET /live/race/<code>: the facts the page needs, from the room. */
async function facts(request: Request, env: Env, rawCode: string): Promise<Response> {
  await limitClient(env, request);
  const code = cleanCode(rawCode);
  return json(await roomOf(env, code).facts(), request, env, { headers: NO_STORE });
}

/* POST /live/race/<code>/run */
async function run(request: Request, env: Env, ctx: ExecutionContext, rawCode: string): Promise<Response> {
  assertTrustedOrigin(request, env);
  const code = cleanCode(rawCode);
  const body = await readJsonObject(request, MAX_LOG_CHARS + 1024, "That run is too long to send.");
  const who = await whoIs(env, request, ctx, code, body.g);
  if (!who) throw new HttpError(401, "unauthenticated", "Sign in, or join from the race's link.");
  if (who.user) await limitUser(env, who.user); else await limitClient(env, request);
  const room = roomOf(env, code);
  const t = await room.target(who.key);
  if (!t) throw new HttpError(409, "no_race", "There is no race to send that to. It may have ended.");
  if (who.user) {
    await spendDaily(env, "u:" + who.user, "live_race", liveCaps(env).races, `You can type ${liveCaps(env).races} live races a day. Try again tomorrow.`);
  }
  let checked;
  try {
    checked = checkedRun(t.board, t.seed, body.log, () => new HttpError(404, "not_found", "That race is gone."));
  } catch (e) {
    /* No result, and the seat is listed as not counted. */
    await room.refuse(who.key);
    throw e;
  }
  /* The run is kept before the room hears of it: the last run in ends the
     race, and the room writes each place onto the rows that are there. A
     run the room then refuses (B8) takes its row back. Kept beside the
     result for the replay (B4a), 30 days; a guest's row carries the
     codename made for the visit and is tied to no account. */
  const row = () => env.DB.prepare(
    `INSERT OR REPLACE INTO live_race_runs (race_id, user_id, guest_id, handle, wpm, acc, ms, log) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
  ).bind(t.raceId, who.user || null, who.guest ? who.key.slice(2) : null, who.handle, checked.wpm, checked.acc, checked.ms, body.log as string).run()
    .catch((e) => console.error("[guerillatype-api] live: the run row failed", e));
  await row();
  const kept = await room.submit(who.key, { wpm: checked.wpm, acc: checked.acc, ms: checked.ms });
  if (!kept.ok) {
    await env.DB.prepare(`DELETE FROM live_race_runs WHERE race_id = ? AND handle = ?`).bind(t.raceId, who.handle).run().catch(() => {});
    throw new HttpError(kept.code === "closed" ? 409 : 422, kept.code === "closed" ? "no_race" : "refused",
      kept.code === "closed" ? "There is no race to send that to. It may have ended." : "This run could not be counted. Type it again.");
  }
  return json({ ok: true, wpm: checked.wpm, acc: checked.acc, ms: checked.ms }, request, env, { headers: NO_STORE });
}

/* POST /live/guest */
async function guest(request: Request, env: Env): Promise<Response> {
  assertTrustedOrigin(request, env);
  await limitClient(env, request);
  const body = await readJsonObject(request, MAX_BODY, "That is too much to send.");
  if (Object.keys(body).some((k) => k !== "code")) throw new HttpError(400, "bad_request", "That is not a race.");
  const code = cleanCode(body.code);
  if (!(await roomOf(env, code).facts()).open) throw notOpen();
  const who = await guestWho(request.headers.get("CF-Connecting-IP"));
  await spendDaily(env, who, "live_guest", liveCaps(env).guestRooms, "You can join 10 live races a day without signing in. Try again tomorrow, or sign in.");
  const exp = Date.now() + GUEST_TOKEN_MS;
  const g: GuestToken = { r: code, id: b64url(crypto.getRandomValues(new Uint8Array(9))), h: generateHandle(), exp };
  return json({ token: await signGuest(env, g), handle: g.h, expiresAt: new Date(exp).toISOString() }, request, env, { headers: NO_STORE });
}

/* The one entry index.ts calls. null: not a live route, or live races are
   off, and the caller answers its ordinary 404. */
export async function route(request: Request, env: Env, ctx: ExecutionContext, pathname: string): Promise<Response | null> {
  if (!liveOn(env) || !env.RACE_ROOM || !pathname.startsWith(ID_PREFIX)) return null;
  const m = request.method;
  const parts = pathname.split("/").filter(Boolean);
  if (parts[0] !== "live") return null;
  if (m === "POST" && parts.length === 2 && parts[1] === "race") return make(request, env, ctx);
  if (m === "POST" && parts.length === 2 && parts[1] === "guest") return guest(request, env);
  if (parts[1] === "race" && parts.length === 3 && m === "GET") {
    return request.headers.get("Upgrade") === "websocket" ? socket(request, env, ctx, parts[2]!) : facts(request, env, parts[2]!);
  }
  if (m === "POST" && parts[1] === "race" && parts.length === 4 && parts[3] === "run") return run(request, env, ctx, parts[2]!);
  return null;
}

/* Results in D1 go 30 days after the race began, as a duel's do, and
   their runs with them (src/sweep.ts). */
export async function sweepLive(env: Env): Promise<number> {
  try {
    const r = await env.DB.prepare(`DELETE FROM live_races WHERE started_at < ?`).bind(isoIn(-KEEP_DAYS * DAY_MS)).run();
    return r.meta?.changes ?? 0;
  } catch {
    return 0;
  }
}
