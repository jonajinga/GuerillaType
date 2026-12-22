import { HttpError, json } from "../http.js";
import { authenticate } from "../auth/session.js";
import { boardHeaders, limitClient, limitUser } from "../social/common.js";
import { openPeriod } from "./history.js";
import { timeSkillHub } from "./time-skill.js";
import { TESTS, RANKED_LANGS, boardFor, periodOf } from "../../../../src/assets/js/engine/ranked.js";
import type { Env } from "../env.js";

/* The leaderboards hub (release 81; plans/boards.md, "Release 81, the
   leaderboards hub").

   GET /lb/hub?lang=<code>
   -> { lang, now, version, boards: [{ board, period, total, leader, me? }] }

   One request for the page that lists every board: for each board of
   the language (every test's board in that language, and the boards
   that are English only), in the period the board opens on (this week
   for a test and the weekly challenge, today for a daily board, this
   year for the text of the year), how many are on it, its leader, and,
   with a session, your own place. A leader is { rank, handle, wpm, acc,
   runMs }: a generated handle and numbers, never words of anyone's. A board
   nobody has typed in its period has total 0 and leader null.

   As GET /lb/:board answers: signed out it is the same for everyone and
   kept for a minute by the browser that asked (boardHeaders); signed in it is private, the people you blocked are passed over for
   the leader (the leader shown keeps the board's rank, as the board's
   rows do, and the count still counts them), and `me` is your rank and
   speed, or null. Limited per person or per address, as the board is.

   One statement. Each board and period's rows are numbered by speed
   (faster first, then earlier, as rankOf counts a place), counted, and
   the first that the caller has not blocked is the leader. An older
   Worker answers this path as GET /lb/:board with "hub", which is no
   board: 404, and the page then lists the boards with no figures. */

/* The tests in a fixed order, so the answer's order never moves. */
const TEST_IDS = Object.keys(TESTS);

/* Every board of a language: "time-15-pl" for Polish, and the boards
   that are English only ("quote-short", "weekly", "year", "code-py") as
   they are. */
export const hubBoards = (lang: string): string[] => TEST_IDS.map((t) => boardFor(t, lang));

interface HubRow { board: string; period: string; handle: string; wpm: number; acc: number; run_ms: number; place: number; n: number; mine: number }

export async function hub(request: Request, env: Env, ctx: ExecutionContext): Promise<Response> {
  const url = new URL(request.url);
  const lang = url.searchParams.get("lang") ?? "en";
  if (lang !== "en" && !(RANKED_LANGS as readonly string[]).includes(lang)) {
    throw new HttpError(400, "bad_lang", "No boards in that language.");
  }
  const session = await authenticate(request, env, ctx);
  if (session) await limitUser(env, session.user.id); else await limitClient(env, request);
  const me = session?.user.id ?? "";

  const nowMs = Date.now();
  const boards = hubBoards(lang);
  const open = new Map(boards.map((b) => [b, openPeriod(b, nowMs)!]));
  /* The three periods a board can open on (never equal: a week, a day
     and a year are written differently); each board is then held to its
     own below. */
  const periods = ["week", "day", "year"].map((w) => periodOf(w, nowMs)!);
  const marks = boards.map((_, i) => `?${i + 5}`).join(", ");

  const { results } = await env.DB.prepare(
    `WITH placed AS (
       SELECT e.board, e.period, e.user_id, u.handle, e.wpm, e.acc, e.ms AS run_ms,
              ROW_NUMBER() OVER (PARTITION BY e.board, e.period ORDER BY e.wpm DESC, e.at ASC) AS place,
              COUNT(*) OVER (PARTITION BY e.board, e.period) AS n,
              (e.user_id IN (SELECT blocked_id FROM blocks WHERE user_id = ?1)) AS hid
         FROM lb_entries e JOIN users u ON u.id = e.user_id
        WHERE e.period IN (?2, ?3, ?4) AND e.board IN (${marks})
     )
     SELECT board, period, handle, wpm, acc, run_ms, place, n, 0 AS mine FROM (
       SELECT board, period, handle, wpm, acc, run_ms, place, n,
              ROW_NUMBER() OVER (PARTITION BY board, period ORDER BY place) AS seen
         FROM placed WHERE hid = 0
     ) WHERE seen = 1
     UNION ALL
     SELECT board, period, handle, wpm, acc, run_ms, place, n, 1 AS mine FROM placed WHERE user_id = ?1`,
  ).bind(me, ...periods, ...boards).all<HubRow>();

  const leaders = new Map<string, HubRow>();
  const mine = new Map<string, HubRow>();
  const totals = new Map<string, number>();
  for (const r of results ?? []) {
    if (open.get(r.board) !== r.period) continue;
    totals.set(r.board, r.n);
    (r.mine ? mine : leaders).set(r.board, r);
  }

  const out = boards.map((board) => {
    const l = leaders.get(board);
    const m = mine.get(board);
    return {
      board, period: open.get(board)!, total: totals.get(board) ?? 0,
      /* The leader's run in full (24 November 2026): its accuracy and how
         long it took, beside its speed. `runMs`, not `ms`, which names a
         Time typed board's figure. */
      leader: l ? { rank: l.place, handle: l.handle, wpm: l.wpm, acc: l.acc, runMs: l.run_ms } : null,
      ...(session ? { me: m ? { rank: m.place, wpm: m.wpm } : null } : {}),
    };
  });
  /* Release 88: Time typed this week and Skill in the language, after
     the speed boards (lb/time-skill.ts, its own two statements). A
     leader there is a place, a handle and the board's own figure: time
     typed in ms, or skill XP. */
  const extra: Record<string, unknown>[] = await timeSkillHub(env, me, lang, nowMs, !!session);
  return json({ lang, now: new Date(nowMs).toISOString(), version: 1, boards: [...out, ...extra] }, request, env, { headers: boardHeaders(!!session) });
}
