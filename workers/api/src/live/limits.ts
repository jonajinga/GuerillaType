import { HttpError } from "../http.js";
import { sha256Hex } from "../crypto.js";
import { today } from "../help/limits.js";
import { clientKey } from "../auth/routes.js";
import type { Env } from "../env.js";

/* Live races' limits (plans/duels-and-live-races.md, B11). Every number
   the plan gives is here, and nowhere else: the room, the routes and the
   tests read these names.

   One daily count is spent: the seats a signed-out network may take
   (LIVE_JOIN_DAILY, a var in wrangler.jsonc, moved without a release as
   the guide's and the chat's are; LIVE_GUEST_DAILY is the rooms of Play
   together, play/routes.ts). It lives in help_counts, the table the
   other daily limits use (B14), under the kind "live_guest".

   Three more settings are unused and limit nothing: LIVE_ROOMS_DAILY,
   LIVE_RACES_DAILY and RACE_NOW_DAILY. Races have had no daily limit since
   the owner's decision of December 16, 2026. */

export const SEATS_DUEL = 2;
export const SEATS_GROUP = 8;
export const WATCHERS = 20;
/* A lobby with one person in it closes after 15 minutes. */
export const LOBBY_ALONE_MS = 15 * 60_000;
/* A race's clock: the time the text takes at 20 wpm, plus 15 seconds. */
export const CLOCK_WPM = 20;
export const CLOCK_EXTRA_MS = 15_000;
export const raceClockMs = (textChars: number): number => Math.ceil((textChars / 5 / CLOCK_WPM) * 60_000) + CLOCK_EXTRA_MS;
/* B6: a finished run counts if it reaches the service before the room's
   clock runs out plus 30 seconds, connected or not. */
export const RUN_GRACE_MS = 30_000;
/* B6: the browser tries for 30 seconds to take its seat back. The room
   keeps a seat in a race for good; in a lobby it frees a seat whose person
   has been gone longer than this, the next time anyone asks. */
export const RECONNECT_GRACE_MS = 30_000;
/* A racer with no key for this long after the start, or after their last
   key, is moved to the watchers and their run ends unfinished (owner,
   December 20, 2026: 20 seconds). Held seats and Race again are as they were. */
export const IDLE_MS = 20_000;
/* B5: five seconds from the call to the start. */
export const COUNTDOWN_MS = 5_000;
/* Race now (now.ts) waits for nobody: its seats are recordings, so its
   room calls the countdown NOW_ARRIVE_MS after its first person arrives,
   and that countdown is NOW_COUNTDOWN_MS, with the text on the page from
   its first moment and the numbers over it for the last three seconds.
   The gap lets the page fetch its recordings before the start reaches
   it. A room nobody has reached NOW_EMPTY_MS after it was made closes.
   The daily race, a race made for friends and a rematch keep
   COUNTDOWN_MS and their own waits. */
export const NOW_COUNTDOWN_MS = 3_500;
export const NOW_ARRIVE_MS = 500;
export const NOW_EMPTY_MS = 30_000;
/* A room starts by itself (release 983): nobody presses Ready. A race of
   two starts when both are seated, by the countdown every race has. A
   group race calls its countdown AUTO_GROUP_MS after the latest person
   sat, once two are here, so a friend still has time to come; its maker
   may start it sooner, or hold it. A room with one person in it waits. */
export const AUTO_GROUP_MS = 10_000;
/* Messages from one socket: 4 a second; a message: 256 bytes. */
export const MESSAGES_PER_SECOND = 4;
export const MAX_FRAME_BYTES = 256;
/* B8: a socket that misbehaves is closed at the third time. */
export const STRIKES = 3;
/* Phrases from one person: 1 every 3 seconds. */
export const PHRASE_GAP_MS = 3_000;
/* A room's own storage is cleared 10 minutes after the race ends. */
export const CLEAR_AFTER_MS = 10 * 60_000;
/* How far back a finished race can be raced again (past.ts, again.ts):
   30 days. The results themselves are kept for good (the owner, December
   16, 2026). */
export const KEEP_DAYS = 30;
/* B8: a log may claim up to two seconds less than the room saw pass. */
export const TIME_ALLOWANCE_MS = 2_000;
/* A guest's token is good for two hours, for one room (B13). */
export const GUEST_TOKEN_MS = 2 * 3_600_000;

export const DEFAULT_ROOMS = 30;
export const DEFAULT_RACES = 100;
export const DEFAULT_GUEST_ROOMS = 10;
/* Seats in live races that one network may take in a day with no account
   (the coordinating session in the owner's place, December 26, 2026): a
   classroom or a family sits behind one network, so joining by a code is
   counted apart from making and from the rooms of Play together. Up to
   this many with nothing asked; then each asks the contact form's check;
   and at GUEST_JOIN_TIMES times as many, no more that day. Where the
   check has no secret, this many is all. */
export const DEFAULT_GUEST_JOINS = 40;
export const GUEST_JOIN_TIMES = 5;

const num = (v: string | undefined, d: number) => {
  const n = Number(v);
  return v !== undefined && v !== "" && Number.isFinite(n) && n >= 0 ? Math.floor(n) : d;
};
export const liveCaps = (env: Env) => ({
  rooms: num(env.LIVE_ROOMS_DAILY, DEFAULT_ROOMS),
  races: num(env.LIVE_RACES_DAILY, DEFAULT_RACES),
  guestRooms: num(env.LIVE_GUEST_DAILY, DEFAULT_GUEST_ROOMS),
  guestJoins: num(env.LIVE_JOIN_DAILY, DEFAULT_GUEST_JOINS),
});

/* The seats a kind of race has, and whether a count is allowed for it. */
export const seatsFor = (kind: string): { min: number; max: number } =>
  kind === "duel" ? { min: SEATS_DUEL, max: SEATS_DUEL } : { min: 2, max: SEATS_GROUP };

/* B17: LIVE_ON "1" opens every room; anything else, or unset, closes them
   all at once, as GUIDE_ON does for the guide. */
export const liveOn = (env: Env): boolean => env.LIVE_ON === "1";

export type DailyKind = "live_room" | "live_race" | "live_guest" | "race_now" | "play_room" | "play_round";

/* One of a day's counts spent, or a refusal past its cap. Atomic: the
   count rises only while under the cap, as chat/limits.ts spendMessage. */
export async function spendDaily(env: Env, who: string, kind: DailyKind, cap: number, message: string, by = 1): Promise<void> {
  /* `by` is how many to count at once, all or none: a long round of a game
     played together is counted as more than one (play/limits.ts). */
  const r = cap >= by ? await env.DB.prepare(
    `INSERT INTO help_counts (day, who, kind, n) VALUES (?1, ?2, ?3, ?5)
     ON CONFLICT (day, who, kind) DO UPDATE SET n = n + ?5 WHERE n + ?5 <= ?4
     RETURNING n`,
  ).bind(today(), who, kind, cap, by).first<{ n: number }>() : null;
  if (!r) throw new HttpError(429, "daily_limit", message);
}

/* A signed-out browser is counted by its network (clientKey: an IPv6
   address by its /64, as everywhere in the service), hashed, so the table
   holds no address. */
export const guestWho = async (address: string | null): Promise<string> => "g:" + (await sha256Hex("live-guest:" + clientKey(address))).slice(0, 32);
