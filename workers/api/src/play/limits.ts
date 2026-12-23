import { HttpError } from "../http.js";
import { spendDaily } from "../live/limits.js";
import { NO_MORE } from "../../../../src/assets/js/together/messages.js";
import type { Env } from "../env.js";

/* What the games' rooms may use in a day (plans/games.md, section 7,
   "Cost"). A room costs its people coming and going, and a round costs
   what test/play-cost.test.ts measures. The two counts for the whole site
   are set so that the rooms can never use more than half of what the
   service may do in a day, and that test does the sum: live races, the
   rating and sync always have the other half. The two for one person keep
   one person from using everyone's.

   PLAY_ROOMS_DAILY and PLAY_ROUNDS_DAILY (wrangler.jsonc) change the
   site's; the counts are in help_counts, as every daily limit's are, and go
   after two days. */
export const DEFAULT_PLAY_ROOMS = 250;
export const DEFAULT_PLAY_ROUNDS = 330;
export const ROOMS_EACH = 30;
export const ROUNDS_EACH = 100;
/* A round is counted again for each three and a half minutes it goes on, and a room for
   each so many messages it hears, so a long one cannot cost more than it
   was counted for. A raid is over in three minutes or so. */
export const ROUND_MS = 3.5 * 60_000;
export const ROUND_MESSAGES = 2400;

const num = (v: string | undefined, d: number) => {
  const n = Number(v);
  return v !== undefined && v !== "" && Number.isFinite(n) && n >= 0 ? Math.floor(n) : d;
};
export const playCaps = (env: Env) => ({
  rooms: num(env.PLAY_ROOMS_DAILY, DEFAULT_PLAY_ROOMS),
  rounds: num(env.PLAY_ROUNDS_DAILY, DEFAULT_PLAY_ROUNDS),
});

/* A room opened or a round started, by the person `who` ("u:" and the
   account, as a seat's key), or a refusal past either count. */
export async function spendPlay(env: Env, who: string, kind: "play_room" | "play_round"): Promise<void> {
  const caps = playCaps(env), room = kind === "play_room";
  await spendDaily(env, who, kind, room ? ROOMS_EACH : ROUNDS_EACH, NO_MORE);
  await spendDaily(env, "all", kind, room ? caps.rooms : caps.rounds, NO_MORE);
}

/* The platform refused, since the day's allowance is used up. Its words
   differ from one part of it to the next. */
export const isSpent = (e: unknown): boolean => /free tier|exceeded/i.test(String((e as Error)?.message ?? e));
export const spentError = () => new HttpError(503, "spent", NO_MORE);
