import { HttpError, assertTrustedOrigin, credentialedOrigins, json } from "../http.js";
import { authenticate, requireUser } from "../auth/session.js";
import { b64url, b64urlText, hmacSha256, textFromB64url, timingSafeEqual } from "../crypto.js";
import { NO_STORE, limitClient, limitUser, readJsonObject, userIdByHandle } from "../social/common.js";
import { areFriends, blockedEitherWay, prefsOf, putPlayAsk } from "../social/inbox.js";
import { pictureFor } from "../social/pictures.js";
import { ranksByHandle } from "../social/ranks.js";
import { looksByHandle } from "../social/worn.js";
import { flagsByHandle } from "../social/codename-flag.js";
import { generateHandle } from "../auth/handle.js";
import { GUEST_TOKEN_MS, guestWho, liveCaps, spendDaily } from "../live/limits.js";
import { normalizeInvite, randomInvite } from "../../../../src/assets/js/social/invites.js";
import { GAMES } from "../../../../src/assets/js/together/messages.js";
import type { Env } from "../env.js";
import type { GameId } from "./room.js";
import { isSpent, spendPlay, spentError } from "./limits.js";
import { campFor, campRoom, get as campGet, keepCampRoom } from "./camps.js";

/* Games played together (plans/games.md, section 7), all under /play/.

     POST /play/room { game, size, camp? } -> { code }
       A new room, its maker signed in. With `camp`, a camp the maker is
       in, its members see it; one already open there is answered instead.
     GET  /play/camp/<id> -> { name, room }: a camp's room (camps.ts).
     GET  /play/room/<code> -> { open, game, size, free }
       What a link's page needs before it asks anyone to join.
     GET  /play/room/<code> as a socket -> the room (room.ts)
       A session, or a guest's token (?g=). The person's codename, picture
       and rank go to the room in headers a browser cannot set.
     POST /play/guest { code } -> { token, handle }
       A codename for a signed-out visit, for this one room, two hours. It
       spends the same daily count as a guest's live races.
     POST /play/room/<code>/ask { to } -> { ok }
       One friend asked, by someone who has a seat.

     POST /play/room/<code>/proof { seat, round, keys } -> { mark }
       A seat's keys for the round just over, by the seat's own token
       (room.ts, "the round's proof"). Once a seat a round.

   There is no list of rooms and no way in for a stranger: a room is
   reached by its link, by a friend's asking, or from a camp by its
   members. A person whom a block
   stands between, and anyone in the room, is told what a closed room
   tells everyone. While PLAY_ON is not "1" every one of these answers as
   an unknown route does. Past the day's rooms (limits.ts), or when the
   service has done all it may in a day, the answer says so and says that
   playing alone still works. */

const MAX_BODY = 512;
const notOpen = () => new HttpError(404, "not_open", "This room is not open.");
const roomOf = (env: Env, code: string) => env.GAME_ROOM!.get(env.GAME_ROOM!.idFromName(code));
export const playOn = (env: Env): boolean => env.PLAY_ON === "1" && !!env.GAME_ROOM;
const cleanCode = (raw: unknown): string => {
  const c = typeof raw === "string" ? normalizeInvite(raw) : null;
  if (!c) throw notOpen();
  return c;
};
async function bodyOf(request: Request, keys: string[]): Promise<Record<string, unknown>> {
  const body = await readJsonObject(request, MAX_BODY, "That is too much to send.");
  if (Object.keys(body).some((k) => !keys.includes(k))) throw new HttpError(400, "bad_request", "That is not a room.");
  return body;
}

/* ---- a guest's token: signed here, for one room ---- */
type Guest = { r: string; id: string; h: string; exp: number };
const seal = (env: Env, body: string) => hmacSha256(env.STATE_SECRET, "play-guest:" + body);
async function readGuest(env: Env, token: string | null, code: string): Promise<Guest | null> {
  if (!token || token.length > 400) return null;
  const [body, sig] = token.split(".");
  if (!body || !sig || !timingSafeEqual(sig, await seal(env, body))) return null;
  try {
    const g = JSON.parse(textFromB64url(body)) as Guest;
    return g.r === code && g.exp > Date.now() ? g : null;
  } catch { return null; }
}

async function make(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const { game, size, camp: campId } = await bodyOf(request, ["game", "size", "camp"]);
  if (typeof game !== "string" || !Object.hasOwn(GAMES, game)) throw new HttpError(400, "bad_game", "There is no such game.");
  if (!(GAMES as unknown as Record<string, { sizes: number[] }>)[game]!.sizes.includes(size as number)) throw new HttpError(400, "bad_size", "That game has no such number of seats.");
  const camp = campId === undefined ? null : await campFor(env, campId, user.id);
  const there = camp && (await campRoom(env, camp.id, user.id));
  if (there) return json({ code: there.code }, request, env, { headers: NO_STORE });
  await spendPlay(env, "u:" + user.id, "play_room");
  /* A code already in use is as good as never drawn; try once more. */
  for (let n = 0; n < 3; n++) {
    const code = randomInvite();
    if (await roomOf(env, code).open({ code, game: game as GameId, size: size as number, maker: "u:" + user.id })) {
      if (camp) await keepCampRoom(env, camp.id, code);
      return json({ code }, request, env, { headers: NO_STORE });
    }
  }
  throw new HttpError(503, "busy", "The room could not be made. Try again.");
}

async function facts(request: Request, env: Env, ctx: ExecutionContext, raw: string): Promise<Response> {
  await limitClient(env, request);
  const s = await authenticate(request, env, ctx).catch(() => null);
  const f = await roomOf(env, cleanCode(raw)).facts(s?.user.id);
  if (!f.open) throw notOpen();
  return json(f, request, env, { headers: NO_STORE });
}

async function guest(request: Request, env: Env): Promise<Response> {
  assertTrustedOrigin(request, env);
  await limitClient(env, request);
  const code = cleanCode((await bodyOf(request, ["code"])).code);
  if (!(await roomOf(env, code).facts()).open) throw notOpen();
  const cap = liveCaps(env).guestRooms;
  await spendDaily(env, await guestWho(request.headers.get("CF-Connecting-IP")), "live_guest", cap, `You can join ${cap} rooms a day without signing in. Try again tomorrow, or sign in.`);
  const g: Guest = { r: code, id: b64url(crypto.getRandomValues(new Uint8Array(9))), h: generateHandle(), exp: Date.now() + GUEST_TOKEN_MS };
  const body = b64urlText(JSON.stringify(g));
  return json({ token: `${body}.${await seal(env, body)}`, handle: g.h }, request, env, { headers: NO_STORE });
}

async function socket(request: Request, env: Env, ctx: ExecutionContext, raw: string): Promise<Response> {
  const origin = request.headers.get("Origin");
  if (!origin || !credentialedOrigins(env).includes(origin)) throw new HttpError(403, "forbidden_origin", "Request origin is not allowed.");
  await limitClient(env, request);
  const code = cleanCode(raw);
  const s = await authenticate(request, env, ctx);
  const g = s ? null : await readGuest(env, new URL(request.url).searchParams.get("g"), code);
  if (!s && !g) throw new HttpError(401, "unauthenticated", "Sign in, or join from the room's link.");
  const handle = s ? s.user.handle : g!.h;
  const [pic, rank] = s ? [await pictureFor(env, s.user.id, handle), (await ranksByHandle(env, [handle])).get(handle)] : [null, null];
  const h = new Headers({ Upgrade: "websocket", "X-Live-Guest": s ? "0" : "1" });
  const set = (k: string, v: string) => h.set(k, encodeURIComponent(v));
  set("X-Live-Key", s ? "u:" + s.user.id : "g:" + g!.id); set("X-Live-User", s ? s.user.id : ""); set("X-Live-Handle", handle);
  set("X-Live-Pic", pic ?? ""); set("X-Live-Rank", rank ? String(rank) : "");
  /* A seat's person looks as they do everywhere: what the picture wears,
     the flag, and the body, read once as they come in (as a race's room
     does, live/routes.ts). A guest keeps the letter. */
  if (s) {
    const looks = await looksByHandle(env, [handle]).catch(() => null);
    set("X-Live-Worn", (pic ? looks?.worn.get(handle) ?? [] : []).join(",")); set("X-Live-Body", looks?.body.get(handle) ?? "");
    set("X-Live-Flag", (await flagsByHandle(env, [handle]).catch(() => null))?.get(handle) ?? "");
  }
  for (const k of ["Sec-WebSocket-Key", "Sec-WebSocket-Version", "Sec-WebSocket-Extensions", "Sec-WebSocket-Protocol"]) {
    const v = request.headers.get(k);
    if (v) h.set(k, v);
  }
  return roomOf(env, code).fetch(new Request("https://play.internal/room", { headers: h }));
}

async function ask(request: Request, env: Env, ctx: ExecutionContext, raw: string): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const code = cleanCode(raw);
  const { to } = await bodyOf(request, ["to"]);
  const room = roomOf(env, code);
  if (!(await room.seated("u:" + user.id))) throw notOpen();
  const target = typeof to === "string" ? await userIdByHandle(env, to) : null;
  if (!target || target === user.id || (await blockedEitherWay(env, user.id, target)) || !(await areFriends(env, user.id, target))) {
    throw new HttpError(404, "not_friend", "You can ask only a friend.");
  }
  if (!(await prefsOf(env, target)).duels) throw new HttpError(409, "off", "They have asks to play turned off.");
  const f = await room.facts(target);
  if (!f.open || !f.free) throw notOpen();
  await putPlayAsk(env, target, user.id, code, f.game!);
  return json({ ok: true }, request, env, { headers: NO_STORE });
}

/* A seat's token is its right to speak for the seat, so no session is
   asked for: a guest proves a round as anyone does. */
const MAX_PROOF = 72 * 1024;
async function proof(request: Request, env: Env, raw: string): Promise<Response> {
  assertTrustedOrigin(request, env);
  await limitClient(env, request);
  const code = cleanCode(raw);
  const body = await readJsonObject(request, MAX_PROOF, "That is too much to send.");
  const { seat, round, keys } = body;
  if (Object.keys(body).length !== 3 || typeof seat !== "string" || !/^[A-Za-z0-9_-]{16,64}$/.test(seat) || !Number.isInteger(round) || typeof keys !== "string") throw new HttpError(400, "bad_request", "That is not a round's keys.");
  const r = await roomOf(env, code).prove(seat, round as number, keys);
  if (!r) throw notOpen();
  return json(r, request, env, { headers: NO_STORE });
}

export async function route(request: Request, env: Env, ctx: ExecutionContext, pathname: string): Promise<Response | null> {
  if (!playOn(env)) return null;
  try { return await answer(request, env, ctx, pathname); } catch (e) { throw !(e instanceof HttpError) && isSpent(e) ? spentError() : e; }
}
async function answer(request: Request, env: Env, ctx: ExecutionContext, pathname: string): Promise<Response | null> {
  const m = request.method, [, what, code, act, more] = pathname.split("/").filter(Boolean);
  if (more) return null;
  if (m === "POST" && what === "room" && !code) return make(request, env, ctx);
  if (m === "POST" && what === "guest" && !code) return guest(request, env);
  if (m === "GET" && what === "camp" && code && !act) return campGet(request, env, ctx, code);
  if (what !== "room" || !code) return null;
  if (m === "GET" && !act) return request.headers.get("Upgrade") === "websocket" ? socket(request, env, ctx, code) : facts(request, env, ctx, code);
  if (m === "POST" && act === "ask") return ask(request, env, ctx, code);
  if (m === "POST" && act === "proof") return proof(request, env, code);
  return null;
}
