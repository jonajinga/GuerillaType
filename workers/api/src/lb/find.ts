import { HttpError, json } from "../http.js";
import { authenticate } from "../auth/session.js";
import { HANDLE_RE, boardHeaders, limitClient, limitUser } from "../social/common.js";
import { isHourBoard } from "../../../../src/assets/js/engine/hour.js";
import { boardSpec } from "../../../../src/assets/js/engine/ranked.js";
import { gameBoard } from "../../../../src/assets/js/games/game-boards.js";
import { seqBoard } from "../../../../src/assets/js/sequences/sequences.js";
import { TIME_BOARD, isSkillLang } from "../../../../src/assets/js/engine/time-skill.js";
import { SERVICE_BOARD } from "../../../../src/assets/js/engine/service.js";
import * as speed from "./routes.js";
import * as games from "./games.js";
import * as sequences from "./sequences.js";
import { ratingAround, seasonParam } from "./rating.js";
import { skillAround, skillParams, timeAround, timePeriod } from "./time-skill.js";
import { serviceAround, servicePeriod } from "./service.js";
import type { Env } from "../env.js";

/* Find a codename on a board (plans/race-and-replay-polish.md, S3).

   GET /lb/find?board=&period=&handle=&layout=&lang=
   -> { board, period, handle, found, rank, entries, total }

   One person's place on one board and the four around it: the two places
   above, theirs and the two below (fewer near an end), each row exactly
   as that board's own GET draws it, with the board's own places, so the
   page draws them with the row code it already has. Each board keeps its
   own ranking and its own opt-out; this file only says which board is
   meant and asks it (the *Around helpers beside each board's reads).

   The match is the whole codename, without regard to case; never a
   prefix or part of one, so the field cannot be used to list people
   (migration 0105 serves it). Found is false, with no rows, when there is
   no such codename, the person has no entry on that board and period, the
   signed-in viewer blocked them, or they are left off that board by its
   own rule (the rating's Show my rating, the others' Post my runs to the
   boards). The answer names the same people the board does, so it is
   private to the viewer when signed in, as the boards are.

   `board` is a test or quote board id, `rating`, `time-typed`, `skill` or
   `skill-<lang>`, `service`, `game:<id>` or `seq:<id>`. `period` is that
   board's own: a test's period, the rating's season; the others take the
   `window` the board takes (Pi Day also its `year`). */

type Around = { rank: number; entries: unknown[]; total: number } | null;

export async function blockedIds(env: Env, me: string | undefined): Promise<Set<string>> {
  if (!me) return new Set();
  const { results } = await env.DB.prepare(`SELECT blocked_id FROM blocks WHERE user_id = ?`).bind(me).all<{ blocked_id: string }>();
  return new Set((results ?? []).map((b) => b.blocked_id));
}

/* Which board is meant, and how to read around a person on it. The
   period is parsed the board's own way, so a bad one answers as the board
   does. Null for a board this does not know. */
function resolve(boardId: string, url: URL, nowMs: number): { period: string; around: (env: Env, userId: string, hide: Set<string>) => Promise<Around> } | null {
  /* A board's page names its window as `period` here; the boards that
     take a `window` read it from there. */
  const asWindow = new URL(url);
  if (!asWindow.searchParams.get("window") && url.searchParams.get("period")) asWindow.searchParams.set("window", url.searchParams.get("period")!);
  if (boardId === "rating") {
    const asSeason = new URL(url);
    if (url.searchParams.has("period")) asSeason.searchParams.set("season", url.searchParams.get("period")!);
    const season = seasonParam(asSeason, nowMs);
    return { period: season, around: (env, id, hide) => ratingAround(env, season, id, hide) };
  }
  if (boardId === TIME_BOARD) {
    const period = timePeriod(url, nowMs);
    return { period, around: (env, id, hide) => timeAround(env, period, id, hide) };
  }
  const lang = /^skill(?:-([a-z]{2,3}))?$/.exec(boardId);
  if (lang) {
    /* "skill-fr" names its language; "skill" takes the `lang` parameter. */
    if (lang[1] && !isSkillLang(lang[1])) return null;
    const asSkill = new URL(url);
    if (lang[1]) asSkill.searchParams.set("lang", lang[1]);
    const asked = skillParams(asSkill);
    return { period: "now", around: (env, id, hide) => skillAround(env, asked.lang, asked.layout, id, hide) };
  }
  if (boardId === SERVICE_BOARD) {
    const { period } = servicePeriod(asWindow, nowMs);
    return { period, around: (env, id, hide) => serviceAround(env, period, id, hide) };
  }
  if (boardId.startsWith("game:")) {
    const id = boardId.slice(5);
    if (!gameBoard(id)) return null;
    const period = games.periodParam(asWindow, id, nowMs);
    return { period, around: (env, uid, hide) => games.aroundUser(env, id, period, uid, hide) };
  }
  if (boardId.startsWith("seq:")) {
    const id = boardId.slice(4);
    if (!seqBoard(id)) return null;
    /* Pi Day's page may name the year as the period. */
    const seqUrl = new URL(asWindow);
    const year = /^\d{4}$/.exec(url.searchParams.get("period") ?? "");
    if (id === "pi-day" && year && !seqUrl.searchParams.get("year")) seqUrl.searchParams.set("year", year[0]);
    const period = sequences.periodParam(seqUrl, id, nowMs);
    return { period, around: (env, uid, hide) => sequences.aroundUser(env, id, period, uid, hide) };
  }
  if (!boardSpec(boardId) || isHourBoard(boardId)) return null;
  const period = speed.periodParam(url, boardId);
  const layout = speed.layoutParam(url);
  return { period, around: (env, id, hide) => speed.aroundUser(env, boardId, period, layout, id, hide) };
}

export async function find(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const url = new URL(request.url);
  const boardId = url.searchParams.get("board") ?? "";
  const nowMs = Date.now();
  const session = await authenticate(request, env, ctx);
  if (session) await limitUser(env, session.user.id); else await limitClient(env, request);
  const handle = (url.searchParams.get("handle") ?? "").trim();
  if (!HANDLE_RE.test(handle)) throw new HttpError(400, "bad_handle", "A codename is letters, digits and hyphens, 3 to 64.");
  const board = resolve(boardId, url, nowMs);
  if (!board) throw new HttpError(404, "no_board", "No such board.");
  const out = (found: { handle: string; rank: number; entries: unknown[]; total: number } | null, stored: string | null, total = 0) => json(
    {
      board: boardId, period: board.period, handle: found ? found.handle : stored, found: !!found,
      rank: found ? found.rank : null, entries: found ? found.entries : [], total: found ? found.total : total,
    }, request, env, { headers: boardHeaders(!!session) });

  const user = await env.DB.prepare(`SELECT id, handle FROM users WHERE lower(handle) = lower(?)`).bind(handle).first<{ id: string; handle: string }>();
  if (!user) return out(null, null);
  const hide = await blockedIds(env, session?.user.id);
  /* A blocked person is never found, and never named: the answer is as
     for a codename that does not exist. */
  if (hide.has(user.id)) return out(null, null);
  const around = await board.around(env, user.id, hide);
  if (!around) return out(null, user.handle);
  return out({ handle: user.handle, ...around }, user.handle);
}
