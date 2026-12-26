import { looksByHandle } from "../social/worn.js";
import { uncounted } from "../../../../src/assets/js/engine/paid.js";
import { passService } from "../lb/service.js";
import { flagsByHandle } from "../social/codename-flag.js";
import { raceNow, recordings, recordingsOf, waitLonger } from "./now.js";
import { racePast, recentRaces } from "./past.js";
import { raceAgain } from "./again.js";
import { track } from "./open-track.js";
import { noteRaceCode } from "./codes.js";
import { getOpenSwitch, getRoomOpen, listIfOpen, openRaces, setOpenSwitch, setRoomBoard, setRoomOpen } from "./open-rooms.js";
import { dailyRace, getDailySwitch, setDailySwitch } from "./daily-race.js";
import { online, onlineOne, getOnlineSwitch, setOnlineSwitch, getChallengeSwitch, setChallengeSwitch, spendChallenge } from "./online.js";
import { HttpError, assertTrustedOrigin, credentialedOrigins, json } from "../http.js";
import { authenticate, requireUser } from "../auth/session.js";
import { DAY_MS, b64url, isoIn, nowIso } from "../crypto.js";
import { NO_STORE, limitClient, limitUser, readJsonObject, userIdByHandle } from "../social/common.js";
import { areFriends, blockedEitherWay, prefsOf, putLiveAsk } from "../social/inbox.js";
import { ensureDefaults, optedOut, setOptOut } from "../social/defaults.js";
import { pictureFor, picturesFor } from "../social/pictures.js";
import { ranksByHandle } from "../social/ranks.js";
import { ensureOpenDuels } from "../social/open-duels.js";
import { isDuelBoard } from "../social/duels.js";
import { MAX_LOG_CHARS, checkedRun } from "../social/replay.js";
import { getVisitorsSwitch, guestRace, guestRun, setVisitorsSwitch } from "./guest-race.js";
import { record } from "./record.js";
import { readGuest, signGuest, type GuestToken } from "./guest-token.js";
import { guestMake, raceOf } from "./guest-make.js";
import { recordRatedRace } from "../lb/rating.js";
import { generateHandle } from "../auth/handle.js";
import { normalizeInvite } from "../../../../src/assets/js/social/invites.js";
import { placeRows } from "../../../../src/assets/js/engine/places.js";
import { KINDS } from "../../../../src/assets/js/live/messages.js";
import { keptAnswer } from "../kept.js";
import type { Env } from "../env.js";
import { mine } from "./mine.js";
import { GUEST_JOIN_TIMES, GUEST_TOKEN_MS, KEEP_DAYS, guestWho, liveCaps, liveOn, seatsFor, spendDaily } from "./limits.js";
import { today as dayNow } from "../help/limits.js";
import { checkPerson } from "../person-check.js";

/* Live races: the routes (plans/duels-and-live-races.md, B13), all under
   /live/. Seen by visitors from release 479 (L2), when LIVE_ON is "1".

     POST /live/race { code, kind, seats } -> { code, kind, seats, board }
       Makes the room for a duel's code. Signed in, and only the duel's
       maker. Spends one of the day's rooms.
     GET  /live/race/<code> (a socket) -> the room
       The Worker reads the session, or checks a guest's token (?g=),
       refuses a pair one of whom blocked the other, and passes the socket
       on with the person's number, codename, picture and rank in headers
       a browser cannot set.
     GET  /live/race/<code> -> { open, kind, state, seats, cap, here, watching, mine? }
       The public facts for the page; `mine`, whether the duel is the
       asker's own, only when a session asks.
     POST /live/race/<code>/run { log, g? } -> { ok, wpm, acc, ms }
       The Worker replays the log (checkedRun), then tells the room the
       result in one call. The replay runs here and not in the room, so the
       room's work on each message stays tiny.
     POST /live/race/<code>/ask { to } -> { ok: true }
       (L2, release 479.) The maker asks a friend to race now: one inbox
       notice, "live_duel", under the day's sends a friend's duel uses.
       Refused for a blocked pair, for a person with Duels turned off, and
       once the room is not open. Since release 539 someone who is not a
       friend may be asked too, if they have Let anyone challenge me on:
       one open ask per pair, and CHALLENGE_DAILY a day (online.ts).
     POST /live/now and GET /live/now/<code>: Race now and its recordings
       (release 540, now.ts); POST /live/now/<code>/wait, Wait longer
       (release 552).
     POST /live/past/<code> and GET /live/recent: Race this, a race of a
       past race, and Races to watch (release 546, past.ts).
     POST /live/again/<code>: Race again with these people, after the
       room has closed (release 547, again.ts).
     GET /live/open, GET and PUT /live/race/<code>/open, and GET and PUT
       /live/open-switch: Open races, the lobby's Open race and Make my
       races open (release 549, open-rooms.ts).
     GET /live/daily, and GET and PUT /live/daily-switch: the daily race
       and its reminder's switch (release 542, daily-race.ts).
     GET /live/online/<handle>: whether one person is online, for a Race
       me link's page (release 548, online.ts).
     GET /live/online, and GET and PUT /live/online-switch and
       /live/challenge-switch: Online now and its two switches (release
       539, online.ts).
     GET  /live/today -> { today, on }
       (Release 537; plans/races-more.md, change 13.) How many races began
       today (UTC), and the code of the newest race under way that is open
       to watch, or null, for the Race page's quiet line. Public: it names
       nobody. Cached for a minute.
     POST /live/guest-race and /live/guest-race/run, and GET and PUT
       /live/visitors-switch: Race now for someone not signed in, and Let
       visitors race my recordings (release RR7, guest-race.ts).
     POST /live/record: a ranked text and the fastest run on it, for
       Typing Race's ghost The record (record.ts).
     GET  /live/status -> { on: true }
       (L2.) Whether live races are on, for the Duel sheet, which asks it
       once. It answers as an unknown route does while LIVE_ON is not "1".
     POST /live/guest { code } -> { token, handle, expiresAt }
       A codename and a signed token for a signed-out visit, good for two
       hours, for one room.
     GET and PUT /live/watch -> { on }
       (L5, release 482.) Let others watch my races, on from the start (an
       opt_outs row, live_watch, only when turned off). Off, every room the
       person makes starts with Open to watch off, and its lobby switch
       cannot turn it on.
     GET /live/race/<code>?w=1 (a socket), signed out and with no token
       (L5): a watcher, who has no seat, takes none of the day's guest
       joins and can only watch.

     GET /live/replay/<code>?round=N&list=1&g=<token> -> the replay of a
       finished race (L5, second half, release 483; B4a). The round is the
       latest by default; `list=1` answers only the rounds that may be
       replayed. { rounds, round, kind, board, seed, endedAt, racers } with
       each racer's codename, picture, rank, place, speed, accuracy, ms and
       keystroke log (the log only for a racer who has Let others replay
       my races on, or who is the viewer). Who may fetch it: whoever could
       have watched the race live. A race that was not open to watch
       (live_races.open_watch, migration 0094) is served only to a person
       who raced it, by their session or their guest token. A run the
       replay refused was never kept, so it is never served. The results
       and their logs are kept (sweepLive).
     GET and PUT /live/replay-switch -> { on }
       (Release 483.) Let others replay my races, on from the start (an
       opt_outs row, live_replay, only when turned off). Off, the person's
       cursor and log are left out of replays other people fetch, and their
       row shows the result alone; they still see their own.
     GET and PUT /live/names-switch -> { on }
       (Release 484.) Show my codename on others' result cards, on from the
       start (an opt_outs row, live_names, only when turned off). Off, the
       person's row in a replay another person fetches reads "A racer",
       with no picture and no rank, and so does the video that replay is
       drawn into; they still see their own name.

   While LIVE_ON is not "1" every one of these answers as an unknown route
   does (B17): `route` returns null and index.ts falls through to its 404. */

const ID_PREFIX = "/live/";
const MAX_BODY = 1024;

const notOpen = () => new HttpError(404, "not_open", "This race is not open.");
const notFound = () => new HttpError(404, "no_replay", "There is no replay of this race.");
const roomOf = (env: Env, code: string) => env.RACE_ROOM!.get(env.RACE_ROOM!.idFromName(code));

function assertSocketOrigin(request: Request, env: Env) {
  if (request.headers.get("Upgrade") !== "websocket") throw new HttpError(426, "upgrade_required", "This address takes a socket.");
  const origin = request.headers.get("Origin");
  if (!origin || !credentialedOrigins(env).includes(origin)) throw new HttpError(403, "forbidden_origin", "Request origin is not allowed.");
}

/* ------------------------------------------------------- a guest's token */

/* signGuest and readGuest: guest-token.ts, shared with whatever else a
   code names. */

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
  /* No daily limit on live races made or typed, or on Race now (owner,
     December 16, 2026). A signed-out browser's joins keep theirs. */
  /* Open to watch starts on, unless the maker turned off Let others watch
     my races (L5). */
  const watch = !(await optedOut(env, user.id, "live_watch"));
  const made = await room.open({ code, kind: kind as "duel" | "group", cap: seats, board: duel.board, maker: "u:" + user.id, watch });
  if (!made.ok) throw notOpen();
  /* What this code is, for the page behind its link (codes.ts). */
  await noteRaceCode(env, code, user.id, duel.ends_at);
  /* Open races (release 549): a group race newly made is listed while
     Make my races open is on. A duel starts unlisted, so a friend asked to
     it never finds the seat taken; Open race in its lobby lists it. */
  if (!there.open && kind === "group") await listIfOpen(env, code, user.id);
  return json({ code, kind, seats: there.open ? there.cap : seats, board: duel.board }, request, env, { headers: NO_STORE });
}

/* GET /live/race/<code> with Upgrade: the socket. */
async function socket(request: Request, env: Env, ctx: ExecutionContext, rawCode: string): Promise<Response> {
  assertSocketOrigin(request, env);
  await limitClient(env, request);
  const code = cleanCode(rawCode);
  const q = new URL(request.url).searchParams;
  let who = await whoIs(env, request, ctx, code, q.get("g"));
  /* A signed-out visitor who only watches needs no token and takes no seat
     and none of the day's guest joins (L5). The room never gives a "w:"
     key a seat. */
  if (!who && q.get("w") === "1") who = { key: "w:" + b64url(crypto.getRandomValues(new Uint8Array(9))), user: "", handle: "Watcher", guest: false };
  if (!who) throw new HttpError(401, "unauthenticated", "Sign in, or join from the race's link.");
  const duel = await raceOf(env, code);
  if (!duel) throw notOpen();
  /* A person blocked by the room's maker is told the race is not open. A
     race a visitor made has no account behind it to block or be blocked. */
  if (who.user && duel.maker_id && who.user !== duel.maker_id && (await blockedEitherWay(env, who.user, duel.maker_id))) throw notOpen();
  let pic: string | null = null;
  let rank: number | null = null;
  let worn: string[] = [];
  let flag = "";
  let body = "";
  if (who.user) {
    pic = await pictureFor(env, who.user, who.handle);
    rank = (await ranksByHandle(env, [who.handle], true)).get(who.handle) ?? null;
    /* The seat's picture is dressed as it is everywhere else, with its flag. */
    /* One read for what the picture wears and for the person's body. A
       body is the person's own character, shown with or without a
       picture, as it is everywhere else. */
    const looks = await looksByHandle(env, [who.handle]).catch(() => null);
    if (pic) worn = looks?.worn.get(who.handle) ?? [];
    body = looks?.body.get(who.handle) ?? "";
    flag = (await flagsByHandle(env, [who.handle]).catch(() => null))?.get(who.handle) ?? "";
  }
  /* A guest keeps the letter: at home a guest is the picture their own
     browser draws, and a seat seeded from the given name would be another
     (the same person everywhere, December 25, 2026). */
  const h = new Headers({ Upgrade: "websocket" });
  const set = (k: string, v: string) => h.set(k, encodeURIComponent(v));
  set("X-Live-Key", who.key); set("X-Live-User", who.user); set("X-Live-Handle", who.handle);
  set("X-Live-Pic", pic ?? ""); set("X-Live-Rank", rank ? String(rank) : ""); h.set("X-Live-Guest", who.guest ? "1" : "0");
  set("X-Live-Worn", worn.join(",")); set("X-Live-Flag", flag); set("X-Live-Body", body);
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
  const f = await roomOf(env, code).facts();
  /* No room and no duel of that code: not open, so a page need not try a socket. */
  const of = await raceOf(env, code);
  if (f.state === null && !of) throw notOpen();
  /* Asked with a session, the facts say whether the duel is theirs. */
  const s = await authenticate(request, env).catch(() => null);
  const mine = s ? of?.maker_id === s.user.id : false;
  /* A race a visitor made has no recorded duel behind it, and its page
     must not offer one. */
  return json({ ...f, ...(s ? { mine } : {}), ...(of && !of.maker_id ? { noDuel: true } : {}) }, request, env, { headers: NO_STORE });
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
  let checked;
  try {
    checked = checkedRun(t.board, t.seed, body.log, () => new HttpError(404, "not_found", "That race is gone."), undefined, env);
  } catch (e) {
    /* No result, and the seat is listed as not counted. */
    await room.refuse(who.key);
    /* A run that earns nothing (engine/paid.js) brings no service points. */
    if (who.user && !who.guest && uncounted((e as { flag?: string }).flag)) await passService(env, who.user, Date.now());
    throw e;
  }
  /* The run is kept before the room hears of it: the last run in ends the
     race, and the room writes each place onto the rows that are there. A
     run the room then refuses (B8) takes its row back. Kept beside the
     result for the replay (B4a), for good; a guest's row carries the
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
  /* A counted run is a rated run (P5): replayed above, and kept by the
     room. Only an account's, and only on a text a board rates. */
  if (who.user && !who.guest) {
    await recordRatedRace(env, who.user, { board: t.board, seed: t.seed, wpm: checked.wpm, acc: checked.acc, chars: checked.correctChars, id: t.raceId });
  }
  return json({ ok: true, wpm: checked.wpm, acc: checked.acc, ms: checked.ms }, request, env, { headers: NO_STORE });
}

/* GET /live/today (release 537): the day's count and a race on now. A
   race "on now" began in the last 15 minutes, has not ended, and was
   open to watch when its countdown began (live_races.open_watch). */
const today = (request: Request, env: Env): Promise<Response> => keptAnswer(request, env, "live-today", 60, () => dayOf(env));

async function dayOf(env: Env): Promise<{ today: number; on: string | null }> {
  const now = Date.now();
  const midnight = new Date(now); midnight.setUTCHours(0, 0, 0, 0);
  let n = 0, on: string | null = null;
  try {
    const c = await env.DB.prepare(`SELECT COUNT(*) AS n FROM live_races WHERE started_at >= ?`).bind(midnight.toISOString()).first<{ n: number }>();
    n = Number(c?.n) || 0;
    const r = await env.DB.prepare(`SELECT code FROM live_races WHERE ended_at IS NULL AND open_watch = 1 AND started_at >= ? ORDER BY started_at DESC LIMIT 1`)
      .bind(new Date(now - 15 * 60_000).toISOString()).first<{ code: string }>();
    on = r?.code ?? null;
  } catch { /* no table yet: nothing to say */ }
  return { today: n, on };
}

/* GET /live/status: only ever a yes; "off" is the 404 every live route
   gives (route returns null), so the site falls back to the recorded duel. */
function status(request: Request, env: Env): Response {
  return json({ on: true }, request, env, { headers: NO_STORE });
}

/* POST /live/race/<code>/ask { to } (L2): the maker asks a friend to race
   now. The same checks askDuel makes (social/duels.ts): a friend only,
   nobody blocked, the friend's Duels switch on, and one of the day's
   sends. The notice is a fixed sentence with the codename in it. */
async function ask(request: Request, env: Env, ctx: ExecutionContext, rawCode: string): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const code = cleanCode(rawCode);
  const body = await readJsonObject(request, MAX_BODY, "That is too much to send.");
  if (Object.keys(body).some((k) => k !== "to")) throw new HttpError(400, "bad_request", "That is not a race.");
  const duel = await duelOf(env, code);
  if (!duel || duel.maker_id !== user.id) throw notOpen();
  const target = typeof body.to === "string" ? await userIdByHandle(env, body.to) : null;
  if (!target || target === user.id || (await blockedEitherWay(env, user.id, target))) {
    throw new HttpError(404, "not_friend", "That person cannot be asked to race.");
  }
  /* A friend, as since L2; or, since release 539 (plans/races-more.md,
     change 4), anyone who has Let anyone challenge me on, once per pair
     at a time and within the day's challenges (online.ts). */
  const friend = await areFriends(env, user.id, target);
  if (!(await prefsOf(env, target)).duels) throw new HttpError(409, "off", "They have duels turned off.");
  if (!(await roomOf(env, code).facts()).open) throw notOpen();
  if (!friend) await spendChallenge(env, user.id, target);
  await putLiveAsk(env, target, user.id, code);
  return json({ ok: true }, request, env, { headers: NO_STORE });
}

/* POST /live/race/<code>/decline (Asking): the one asked says Not now,
   and the race's lobby hears their name. Only a person who holds the ask
   to this race may say it, and it is said once: the ask is marked seen.
   Nothing is told about a person who was not asked, and nothing at all
   once the race has begun. */
async function decline(request: Request, env: Env, ctx: ExecutionContext, rawCode: string): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const code = cleanCode(rawCode);
  const held = await env.DB.prepare(
    `UPDATE notices SET seen = 1 WHERE user_id = ? AND kind = 'live_duel' AND ref = ? AND seen = 0`,
  ).bind(user.id, code).run();
  if (held.meta.changes) await roomOf(env, code).declined(user.handle);
  return json({ ok: true }, request, env, { headers: NO_STORE });
}

/* POST /live/guest { code, token? }: a seat's token for a person with no
   account. Counted by network (limits.ts): free up to the day's joins,
   then the contact form's check for each (`token`), then no more. */
async function guest(request: Request, env: Env): Promise<Response> {
  assertTrustedOrigin(request, env);
  await limitClient(env, request);
  const body = await readJsonObject(request, 8192, "That is too much to send.");
  if (Object.keys(body).some((k) => k !== "code" && k !== "token")) throw new HttpError(400, "bad_request", "That is not a race.");
  const code = cleanCode(body.code);
  if (!(await roomOf(env, code).facts()).open) throw notOpen();
  const who = await guestWho(request.headers.get("CF-Connecting-IP"));
  const free = liveCaps(env).guestJoins, most = env.TURNSTILE_SECRET ? free * GUEST_JOIN_TIMES : free;
  const message = `You can join ${most} live races a day without signing in. Try again tomorrow, or sign in.`;
  const n = (await env.DB.prepare(`SELECT n FROM help_counts WHERE day = ? AND who = ? AND kind = 'live_guest'`).bind(dayNow(), who).first<{ n: number }>())?.n ?? 0;
  if (n >= free && n < most) {
    if (typeof body.token !== "string" || !body.token) throw new HttpError(403, "challenge", "There is one quick check first.");
    await checkPerson(env, body.token, "The check that you are a person did not finish. Wait a moment, then press Join the race again.",
      "The check that you are a person could not be reached. Try again shortly.");
  }
  await spendDaily(env, who, "live_guest", most, message);
  const exp = Date.now() + GUEST_TOKEN_MS;
  const g: GuestToken = { r: code, id: b64url(crypto.getRandomValues(new Uint8Array(9))), h: generateHandle(), exp };
  return json({ token: await signGuest(env, g), handle: g.h, expiresAt: new Date(exp).toISOString() }, request, env, { headers: NO_STORE });
}

/* GET and PUT /live/watch: Let others watch my races, on from the start. */
async function getWatch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  return json({ on: !(await optedOut(env, user.id, "live_watch")) }, request, env, { headers: NO_STORE });
}
async function setWatch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const body = await readJsonObject(request, 256, "Too much to save.");
  if (Object.keys(body).some((k) => k !== "on") || typeof body.on !== "boolean") throw new HttpError(400, "bad_watch", "It is on or off.");
  await ensureDefaults(env);
  await setOptOut(env, user.id, "live_watch", !body.on).run();
  return json({ on: body.on }, request, env, { headers: NO_STORE });
}

/* GET /live/replay/<code> (B4a). */
type RoundRow = { id: string; round: number; kind: string; board: string; seed: number; maker_id: string | null; ended_at: string; open_watch: number };
type RunRow = { user_id: string | null; guest_id: string | null; handle: string; place: number; wpm: number; acc: number; ms: number; start_ms: number | null; log: string };

async function replay(request: Request, env: Env, ctx: ExecutionContext, rawCode: string): Promise<Response> {
  await limitClient(env, request);
  const code = cleanCode(rawCode);
  const q = new URL(request.url).searchParams;
  /* Anyone may ask: the session or the guest token, if there is one, says
     who they are; nobody at all is a visitor who only watches. */
  const who = await whoIs(env, request, ctx, code, q.get("g"));
  const { results } = await env.DB.prepare(
    `SELECT id, round, kind, board, seed, maker_id, ended_at, open_watch FROM live_races
      WHERE code = ? AND ended_at IS NOT NULL ORDER BY round`,
  ).bind(code).all<RoundRow>();
  const all = results ?? [];
  if (!all.length) throw notFound();
  /* A person who is blocked by the room's maker is told it is not open,
     as at the socket. */
  const maker = all[0]!.maker_id;
  if (who && who.user && maker && who.user !== maker && (await blockedEitherWay(env, who.user, maker))) throw notFound();
  /* The rounds this viewer may replay: the open ones, and any they raced. */
  const mineOf = new Set<string>();
  if (who) {
    const ids = all.map((r) => r.id);
    const marks = ids.map(() => "?").join(", ");
    const mine = await env.DB.prepare(
      `SELECT DISTINCT race_id FROM live_race_runs WHERE race_id IN (${marks}) AND ${who.guest ? "guest_id" : "user_id"} = ?`,
    ).bind(...ids, who.guest ? who.key.slice(2) : who.user).all<{ race_id: string }>();
    for (const r of mine.results ?? []) mineOf.add(r.race_id);
  }
  const allowed = all.filter((r) => r.open_watch !== 0 || mineOf.has(r.id));
  if (!allowed.length) throw notFound();
  const rounds = allowed.map((r) => ({ round: r.round, endedAt: r.ended_at }));
  if (q.get("list") === "1") return json({ rounds }, request, env, { headers: NO_STORE });
  const want = q.get("round");
  let pick: RoundRow | undefined = allowed[allowed.length - 1];
  if (want !== null) {
    const n = /^\d{1,4}$/.test(want) ? Number(want) : -1;
    pick = allowed.find((r) => r.round === n);
  }
  if (!pick) throw notFound();
  const runs = ((await env.DB.prepare(
    `SELECT user_id, guest_id, handle, place, wpm, acc, ms, start_ms, log FROM live_race_runs WHERE race_id = ? AND place IS NOT NULL AND removed_at IS NULL ORDER BY place`,
  ).bind(pick.id).all<RunRow>()).results ?? []);
  const viewerId = who && who.user ? who.user : "";
  const racers: Record<string, unknown>[] = [];
  const names = runs.filter((r) => r.user_id).map((r) => r.handle);
  const pics = names.length ? await picturesFor(env, viewerId, names) : new Map<string, string | null>();
  const ranks = names.length ? await ranksByHandle(env, names, true) : new Map<string, number>();
  for (const r of runs) {
    const you = !!who && (who.guest ? !!r.guest_id && r.guest_id === who.key.slice(2) : !!r.user_id && r.user_id === who.user);
    /* A pair of whom one blocked the other see nothing of each other (B13). */
    if (!you && viewerId && r.user_id && (await blockedEitherWay(env, viewerId, r.user_id))) continue;
    /* Let others replay my races, off: the result alone, to anyone else. */
    const shown = you || !r.user_id || !(await optedOut(env, r.user_id, "live_replay"));
    /* Show my codename on others' result cards, off: "A racer", no picture. */
    const named = you || !r.user_id || !(await optedOut(env, r.user_id, "live_names"));
    racers.push({
      handle: named ? r.handle : "A racer", pic: named && r.user_id ? pics.get(r.handle) ?? null : null, rank: named && r.user_id ? ranks.get(r.handle) ?? null : null,
      guest: !r.user_id, place: r.place, wpm: r.wpm, acc: r.acc, ms: r.ms, startMs: r.start_ms, you, shown, log: shown ? r.log : null,
    });
  }
  /* A Race now, a race of a past race, or the daily race: its recordings
     were seats too, so the replay plays them, each from its kept log and
     marked as a recording, and the places are by speed, as its finish
     showed them (the owner's report of December 16, 2026). Their first
     round only: Race again in such a room has none. */
  if (pick.round === 1) {
    const got = await recordingsOf(env, viewerId, code).catch(() => null);
    if (got && got.recs.length) {
      for (const r of got.recs) {
        racers.push({ handle: r.handle ?? "A racer", pic: r.handle ? r.pic : null, rank: null, guest: false, place: 0,
          wpm: r.wpm, acc: r.acc, ms: r.ms, you: false, shown: true, log: r.log, rec: true });
      }
      const placed = placeRows(racers.map((r) => ({ r, wpm: Number(r.wpm), ms: Number(r.ms), rec: !!r.rec, counted: true })));
      racers.splice(0, racers.length, ...placed.map((p: { r: Record<string, unknown>; place: number }) => ({ ...p.r, place: p.place })));
    }
  }
  return json({ code, round: pick.round, rounds, kind: pick.kind, board: pick.board, seed: pick.seed, endedAt: pick.ended_at, racers },
    request, env, { headers: NO_STORE });
}

/* GET and PUT /live/replay-switch: Let others replay my races, on from the start. */
async function getReplaySwitch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  return json({ on: !(await optedOut(env, user.id, "live_replay")) }, request, env, { headers: NO_STORE });
}
async function setReplaySwitch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const body = await readJsonObject(request, 256, "Too much to save.");
  if (Object.keys(body).some((k) => k !== "on") || typeof body.on !== "boolean") throw new HttpError(400, "bad_replay", "It is on or off.");
  await ensureDefaults(env);
  await setOptOut(env, user.id, "live_replay", !body.on).run();
  return json({ on: body.on }, request, env, { headers: NO_STORE });
}

/* GET and PUT /live/names-switch: Show my codename on others' result cards, on from the start. */
async function getNamesSwitch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  return json({ on: !(await optedOut(env, user.id, "live_names")) }, request, env, { headers: NO_STORE });
}
async function setNamesSwitch(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const body = await readJsonObject(request, 256, "Too much to save.");
  if (Object.keys(body).some((k) => k !== "on") || typeof body.on !== "boolean") throw new HttpError(400, "bad_names", "It is on or off.");
  await ensureDefaults(env);
  await setOptOut(env, user.id, "live_names", !body.on).run();
  return json({ on: body.on }, request, env, { headers: NO_STORE });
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
  if (m === "POST" && parts.length === 2 && parts[1] === "guest-make") return guestMake(request, env);
  if (m === "POST" && parts.length === 2 && parts[1] === "guest-race") return guestRace(request, env);
  if (m === "POST" && parts.length === 3 && parts[1] === "guest-race" && parts[2] === "run") return guestRun(request, env);
  if (m === "POST" && parts.length === 2 && parts[1] === "record") return record(request, env, ctx);
  if (parts.length === 2 && parts[1] === "visitors-switch" && m === "GET") return getVisitorsSwitch(request, env, ctx);
  if (parts.length === 2 && parts[1] === "visitors-switch" && m === "PUT") return setVisitorsSwitch(request, env, ctx);
  if (m === "GET" && parts.length === 2 && parts[1] === "status") return status(request, env);
  if (m === "GET" && parts.length === 2 && parts[1] === "today") return today(request, env);
  if (m === "GET" && parts.length === 2 && parts[1] === "online") return online(request, env, ctx);
  if (m === "GET" && parts.length === 3 && parts[1] === "online") return onlineOne(request, env, ctx, parts[2]!);
  if (m === "POST" && parts.length === 2 && parts[1] === "now") return raceNow(request, env, ctx);
  if (m === "POST" && parts.length === 3 && parts[1] === "past") return racePast(request, env, ctx, parts[2]!);
  if (m === "GET" && parts.length === 2 && parts[1] === "recent") return recentRaces(request, env, ctx);
  if (m === "POST" && parts.length === 3 && parts[1] === "again") return raceAgain(request, env, ctx, parts[2]!);
  if (m === "GET" && parts.length === 2 && parts[1] === "daily") return dailyRace(request, env, ctx);
  if (parts.length === 2 && parts[1] === "daily-switch" && m === "GET") return getDailySwitch(request, env, ctx);
  if (parts.length === 2 && parts[1] === "daily-switch" && m === "PUT") return setDailySwitch(request, env, ctx);
  if (m === "GET" && parts.length === 3 && parts[1] === "now") return recordings(request, env, ctx, parts[2]!);
  if (m === "POST" && parts.length === 4 && parts[1] === "now" && parts[3] === "wait") return waitLonger(request, env, ctx, parts[2]!);
  if (m === "GET" && parts.length === 4 && parts[1] === "now" && parts[3] === "track") return track(request, env, ctx, parts[2]!);
  if (parts.length === 2 && parts[1] === "online-switch" && m === "GET") return getOnlineSwitch(request, env, ctx);
  if (parts.length === 2 && parts[1] === "online-switch" && m === "PUT") return setOnlineSwitch(request, env, ctx);
  if (parts.length === 2 && parts[1] === "challenge-switch" && m === "GET") return getChallengeSwitch(request, env, ctx);
  if (parts.length === 2 && parts[1] === "challenge-switch" && m === "PUT") return setChallengeSwitch(request, env, ctx);
  if (parts.length === 2 && parts[1] === "watch" && m === "GET") return getWatch(request, env, ctx);
  if (parts.length === 2 && parts[1] === "watch" && m === "PUT") return setWatch(request, env, ctx);
  if (parts.length === 2 && parts[1] === "replay-switch" && m === "GET") return getReplaySwitch(request, env, ctx);
  if (parts.length === 2 && parts[1] === "replay-switch" && m === "PUT") return setReplaySwitch(request, env, ctx);
  if (parts.length === 2 && parts[1] === "names-switch" && m === "GET") return getNamesSwitch(request, env, ctx);
  if (parts.length === 2 && parts[1] === "names-switch" && m === "PUT") return setNamesSwitch(request, env, ctx);
  if (parts[1] === "replay" && parts.length === 3 && m === "GET") return replay(request, env, ctx, parts[2]!);
  if (parts[1] === "race" && parts.length === 3 && m === "GET") {
    return request.headers.get("Upgrade") === "websocket" ? socket(request, env, ctx, parts[2]!) : facts(request, env, parts[2]!);
  }
  if (m === "POST" && parts[1] === "race" && parts.length === 4 && parts[3] === "run") return run(request, env, ctx, parts[2]!);
  if (m === "POST" && parts[1] === "race" && parts.length === 4 && parts[3] === "ask") return ask(request, env, ctx, parts[2]!);
  if (m === "POST" && parts[1] === "race" && parts.length === 4 && parts[3] === "decline") return decline(request, env, ctx, parts[2]!);
  if (parts[1] === "race" && parts.length === 4 && parts[3] === "open" && m === "GET") return getRoomOpen(request, env, ctx, parts[2]!);
  if (parts[1] === "race" && parts.length === 4 && parts[3] === "open" && m === "PUT") return setRoomOpen(request, env, ctx, parts[2]!);
  if (parts[1] === "race" && parts.length === 4 && parts[3] === "board" && m === "PUT") return setRoomBoard(request, env, ctx, parts[2]!);
  if (m === "GET" && parts.length === 2 && parts[1] === "open") return openRaces(request, env, ctx);
  if (m === "GET" && parts.length === 2 && parts[1] === "mine") return mine(request, env, ctx);
  if (parts.length === 2 && parts[1] === "open-switch" && m === "GET") return getOpenSwitch(request, env, ctx);
  if (parts.length === 2 && parts[1] === "open-switch" && m === "PUT") return setOpenSwitch(request, env, ctx);
  return null;
}

/* Results in D1 were swept 30 days after the race began. Since December
   16, 2026 races and duels are kept (the owner), with their runs and logs,
   so every finished race can be watched again; they go only with the
   account (ON DELETE CASCADE). Kept so callers need not change. */
export async function sweepLive(_env: Env): Promise<number> {
  return 0;
}
