import { HttpError, assertTrustedOrigin, json } from "../http.js";
import { requireUser } from "../auth/session.js";
import { limitUser, readJsonObject } from "./common.js";
import { periodEnd, periodOf, shiftPeriod } from "../../../../src/assets/js/engine/ranked.js";
import { MIN_TYPISTS, isTeam, leadersOf, pickForMe, rankTeams } from "../../../../src/assets/js/social/teams.js";
import type { Env } from "../env.js";

/* Teams by bandana color (release 65; plans/social.md, section 6, and
   plans/boards.md, "Release 65, teams by bandana color").

   A person with an account joins one of four teams (social/teams.js),
   by choosing a color or by Choose for me (PUT /teams/me). Every run
   this Worker replays and accepts while they are on a team adds its
   characters typed correctly to their typing for the week, under that
   team (recordTeamRun): a ranked run (POST /lb/submit), a duel's run and
   a group race's run, the "counted runs" of release 58. Nothing the
   browser claims is counted, and nothing is counted for someone on no
   team.

   GET /teams answers the week's table, worked out when asked: each
   team's characters divided by the members who typed (65.3 A), shown
   only once MIN_TYPISTS typed, and nothing else about anyone. No member
   list, no count of members, no count of typists ever leaves here. A
   person sees which team is their own, and nobody else's.

   One change a season (a calendar quarter, as the rating's). Leaving
   (DELETE /teams/me) deletes the person's typing at once and takes it
   out of the team's score; the row stays, with no team, until the
   season ends, so leaving and joining again counts as the change.

   The hourly sweep (src/sweep.ts) deletes a week's typing once it is
   older than last week, and the rows of people who left in an earlier
   season. */

type Member = { team: string | null; picked: number; season: string; changed: string | null };

const seasonOf = (ms: number) => periodOf("season", ms) as string;
const weekOf = (ms: number) => periodOf("week", ms) as string;
/* Characters in one run: a ten-minute run at 300 wpm is 15,000; more is
   not a run a person typed. */
const MAX_RUN_CHARS = 20_000;

async function memberOf(env: Env, userId: string, nowMs: number): Promise<Member | null> {
  const m = await env.DB.prepare(`SELECT team, picked, season, changed FROM team_members WHERE user_id = ?`)
    .bind(userId).first<Member>();
  /* Someone who left in an earlier season is as someone who never joined. */
  if (m && m.team == null && m.season !== seasonOf(nowMs)) return null;
  return m;
}

/* A week's table: each team's characters and typists, from the rows. */
async function table(env: Env, week: string) {
  const { results } = await env.DB.prepare(
    `SELECT team, SUM(chars) AS chars, COUNT(DISTINCT user_id) AS typists
       FROM team_typing WHERE week = ? AND chars > 0 GROUP BY team`,
  ).bind(week).all<{ team: string; chars: number; typists: number }>();
  return rankTeams((results ?? []).filter((r) => isTeam(r.team)));
}

/* What GET /teams answers, for `userId`:
   { season, week, resetsAt, nextSeason, min, teams: [{ id, score, place }],
     last: [ids], mine: { team, picked, changeOpen } }
   `teams` is every team, highest score first, `score` null while too
   few typed; `last` the teams that led last week; `mine.team` null
   when not on one. */
async function view(env: Env, userId: string, nowMs = Date.now()) {
  const season = seasonOf(nowMs), week = weekOf(nowMs);
  const m = await memberOf(env, userId, nowMs);
  return {
    season,
    week,
    resetsAt: new Date(periodEnd(week)!).toISOString(),
    nextSeason: new Date(periodEnd(season)!).toISOString(),
    min: MIN_TYPISTS,
    teams: await table(env, week),
    last: leadersOf(await table(env, shiftPeriod(week, -1) as string)),
    mine: {
      team: m ? m.team : null,
      picked: !!(m && m.team && m.picked),
      /* Joining for the first time is always open; a move (from a team,
         or back after leaving) once a season. */
      changeOpen: !m || m.changed !== season,
    },
    version: 1,
  };
}

/* GET /teams -> view */
export async function get(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  return json(await view(env, user.id), request, env);
}

/* A random number in [0, 1) from the Worker's own source. */
const random = () => crypto.getRandomValues(new Uint32Array(1))[0]! / 2 ** 32;

/* PUT /teams/me { team: "red" | "gold" | "green" | "blue" | "any" } -> view.
   "any" is Choose for me, for someone on no team: the site picks at
   random among the teams with the fewest members. Joining for the
   first time is free; any later move, from a team or back after
   leaving, is the season's one change, and a second is refused with
   409. Choosing your own team again changes nothing. */
export async function put(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const body = await readJsonObject(request, 256, "Too much to save.");
  const asked = body.team;
  if (asked !== "any" && !isTeam(asked)) throw new HttpError(400, "bad_team", "Choose red, gold, green or blue.");
  const nowMs = Date.now();
  const season = seasonOf(nowMs), at = new Date(nowMs).toISOString();
  const m = await memberOf(env, user.id, nowMs);
  if (asked === "any" && m && m.team) throw new HttpError(400, "bad_team", "Choose a color to change to.");
  if (m && m.team === asked) return json(await view(env, user.id, nowMs), request, env);
  if (m && m.changed === season) {
    throw new HttpError(409, "changed_already", "You have changed team this season. You can change again when the next season begins.");
  }
  let team = asked as string;
  if (asked === "any") {
    const { results } = await env.DB.prepare(`SELECT team, COUNT(*) AS n FROM team_members WHERE team IS NOT NULL GROUP BY team`)
      .all<{ team: string; n: number }>();
    team = pickForMe(Object.fromEntries((results ?? []).map((r) => [r.team, r.n])), random) as string;
  }
  const picked = asked === "any" ? 1 : 0;
  if (!m) {
    await env.DB.prepare(
      `INSERT INTO team_members (user_id, team, picked, at, season, changed) VALUES (?, ?, ?, ?, ?, NULL)
       ON CONFLICT (user_id) DO UPDATE SET team = excluded.team, picked = excluded.picked, at = excluded.at,
         season = excluded.season, changed = NULL`,
    ).bind(user.id, team, picked, at, season).run();
  } else {
    await env.DB.prepare(`UPDATE team_members SET team = ?, picked = ?, at = ?, season = ?, changed = ? WHERE user_id = ?`)
      .bind(team, picked, at, season, season, user.id).run();
  }
  return json(await view(env, user.id, nowMs), request, env);
}

/* DELETE /teams/me -> view (idempotent): leave the team. Your typing is
   deleted at once, so it leaves the team's score; the row stays, with
   no team, until the season ends. */
export async function leave(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  assertTrustedOrigin(request, env);
  const { user } = await requireUser(request, env, ctx);
  await limitUser(env, user.id);
  const nowMs = Date.now();
  const m = await memberOf(env, user.id, nowMs);
  if (m && m.team) {
    await env.DB.batch([
      env.DB.prepare(`UPDATE team_members SET team = NULL, picked = 0, at = ?, season = ? WHERE user_id = ?`)
        .bind(new Date(nowMs).toISOString(), seasonOf(nowMs), user.id),
      env.DB.prepare(`DELETE FROM team_typing WHERE user_id = ?`).bind(user.id),
    ]);
  }
  return json(await view(env, user.id, nowMs), request, env);
}

/* A run this Worker replayed and accepted: its characters typed
   correctly count toward the week, under the team the typist is on now.
   Nothing for someone on no team. Never costs the run: a failure is
   logged and the run stands. */
export async function recordTeamRun(env: Env, userId: string, correctChars: number, nowMs = Date.now()): Promise<void> {
  const chars = Math.round(Number(correctChars));
  if (!Number.isFinite(chars) || chars <= 0 || chars > MAX_RUN_CHARS) return;
  try {
    await env.DB.prepare(
      `INSERT INTO team_typing (user_id, week, team, chars, runs)
         SELECT ?1, ?2, team, ?3, 1 FROM team_members WHERE user_id = ?1 AND team IS NOT NULL
       ON CONFLICT (user_id, week, team) DO UPDATE SET chars = chars + excluded.chars, runs = runs + 1`,
    ).bind(userId, weekOf(nowMs), chars).run();
  } catch (e) {
    /* A Worker deployed before its migration has no table yet. */
    console.error("[guerillatype-api] counting a run for a team failed", e);
  }
}

/* The sweep's part: a week's typing once it is older than last week,
   and the rows of people who left in an earlier season. */
export async function sweepTeams(env: Env, nowMs = Date.now()): Promise<void> {
  await env.DB.prepare(`DELETE FROM team_typing WHERE week < ?`).bind(shiftPeriod(weekOf(nowMs), -1)).run();
  await env.DB.prepare(`DELETE FROM team_members WHERE team IS NULL AND season < ?`).bind(seasonOf(nowMs)).run();
}
