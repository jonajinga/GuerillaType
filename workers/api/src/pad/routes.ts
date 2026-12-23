import { credentialedOrigins, HttpError } from "../http.js";
import { requireUser } from "../auth/session.js";
import { limitUser } from "../social/common.js";
import { spendDaily } from "../live/limits.js";
import type { Env } from "../env.js";

/* GET /me/pad?as=desk|phone, a WebSocket: this account's own room (room.ts).
   PAD_ON "1" opens it; "0" or unset, and it is an unknown route. A day allows
   each account OPENINGS_EACH and the whole site PAD_DAILY of them. */
export const OPENINGS_EACH = 30, DEFAULT_PAD_DAILY = 100;
const NO_MORE = "That is as often as a phone can be joined in a day. Try again tomorrow.";
export const padOn = (env: Env): boolean => env.PAD_ON === "1" && !!env.PAD_ROOM;
export const padDaily = (env: Env): number => { const n = Number(env.PAD_DAILY); return env.PAD_DAILY && Number.isInteger(n) && n >= 0 ? n : DEFAULT_PAD_DAILY; };
export async function route(request: Request, env: Env, ctx: ExecutionContext, pathname: string): Promise<Response | null> {
  if (!padOn(env) || pathname !== "/me/pad" || request.method !== "GET" || request.headers.get("Upgrade") !== "websocket") return null;
  const origin = request.headers.get("Origin"), as = new URL(request.url).searchParams.get("as");
  if (!origin || !credentialedOrigins(env).includes(origin)) throw new HttpError(403, "forbidden_origin", "Request origin is not allowed.");
  if (as !== "desk" && as !== "phone") throw new HttpError(400, "bad_side", "Send as: desk or phone.");
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  await spendDaily(env, "u:" + user.id, "pad", OPENINGS_EACH, NO_MORE);
  await spendDaily(env, "all", "pad", padDaily(env), NO_MORE);
  const h = new Headers({ Upgrade: "websocket", "X-Pad-As": as });
  for (const k of ["Sec-WebSocket-Key", "Sec-WebSocket-Version", "Sec-WebSocket-Extensions"]) { const v = request.headers.get(k); if (v) h.set(k, v); }
  return env.PAD_ROOM!.get(env.PAD_ROOM!.idFromName(user.id)).fetch(new Request("https://pad.internal/room", { headers: h }));
}
