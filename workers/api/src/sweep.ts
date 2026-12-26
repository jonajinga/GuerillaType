import { DAY_MS, isoIn, nowIso } from "./crypto.js";
import { TICKET_TTL_MS } from "./lb/ticket.js";
import { NOTICE_TTL_DAYS } from "./social/inbox.js";
import { RECORD_FROM_HOUR, recordPlaces, sweepPlaceDays } from "./lb/history.js";
import { FEED_TTL_DAYS } from "./social/feed.js";
import { sweepCampWeeks, weekTimeCutoff } from "./social/groups.js";
import { sweepMessages } from "./messages/routes.js";
import { sweepChat } from "./chat/routes.js";
import { sweepLive } from "./live/routes.js";
import { sweepRaceNow } from "./live/now.js";
import { remindDailyRace } from "./live/daily-race.js";
import { sweepRacePast, tellPastRaces } from "./live/past.js";
import { sweepCampRooms } from "./play/camps.js";
import { sweepLiveOpen } from "./live/open-rooms.js";
import { sweepRaceCodes } from "./live/codes.js";
import { sweepCompetitions } from "./comp/guests.js";
import { sweepGolf } from "./play/golf.js";
import { sweepTracks } from "./live/open-track.js";
import { sweepMisses, sweepTicker } from "./totals/routes.js";
import { buildProfileTotals } from "./totals/people.js";
import { pairRivals, sweepRivals } from "./social/rival.js";
import { sweepGroupLeague } from "./social/group-league.js";
import { sweepRuns } from "./lb/improved.js";
import { sweepTeams } from "./social/teams.js";
import { sweepHourRuns } from "./lb/hour.js";
import { sweepTimeSkill } from "./lb/time-skill.js";
import { sweepService } from "./lb/service.js";
import { sweepReports } from "./lb/reports.js";
import { placeLeagues, sweepLeagues } from "./lb/leagues.js";
import { sweepLogs } from "./lb/fairness.js";
import { sweepArrivals } from "./social/trading-post.js";
import { sweepExchanges } from "./social/exchanges.js";
import { sweepGames } from "./social/group-games.js";
import { sweepPlaces } from "./auth/place.js";
import { sweepBosses } from "./social/shared-boss.js";
import { sweepVoteMarks } from "./votes/routes.js";
import { notifyResets } from "./lb/stars.js";
import { sweepOpenDuels } from "./social/open-duels.js";
import { sweepSeries } from "./social/duel-series.js";
import { sweepDailyDuels } from "./social/daily-duel.js";
import { sweepProgressLinks } from "./progress/routes.js";
import { sweepClasses } from "./social/classes.js";
import { sweepFamilies } from "./social/families.js";
import { sweepPush } from "./push/send.js";
import { sweepFriendAsks } from "./social/friend-asks.js";
import { befriendEveryone } from "./social/owner-friend.js";
import { sweepGameBoards } from "./lb/games.js";
import { sweepSeqBoards } from "./lb/sequences.js";
import { sweepActiveDays } from "./active-days.js";
import { closeSeason } from "./lb/honors.js";
import { closeRatingSeason, fillSeasonFromBoards, weeklyRecompute } from "./lb/rating.js";
import type { Env } from "./env.js";

/* Retention, in one place.

   Every table here holds rows that stop being useful at a known moment,
   and the privacy page states how long each is kept. A promise like that
   is only true if something actually deletes the rows on time even when
   nobody is using the site, so this runs from a Cron Trigger once an hour
   (wrangler.jsonc, "triggers") as well as opportunistically from the
   request paths that create the rows.

   What it removes, and when:
   - sign-in links: a used one as soon as it has expired, an unused one
     about a day after it expired (kept that long so the per-address daily
     limit in auth/email.ts can count it);
   - sessions, as soon as they have expired (a signed-out session is
     deleted on the spot, in auth/session.ts);
   - the days an account was active, 400 days after the
     day (active-days.ts);
   - profile tombstones, a year after the deletion they record;
   - the daily mail counters, after a week, and each day's counts of
     sign-in links by client network, once the day is over;
   - inbox notices, duels and group races with their runs, 30 days
     after they were made, and each day's count of notices sent, after
     two days (social/inbox.ts, group-races.ts); brackets and relays with
     their rows (release 68), 30 days after they began
     (social/group-games.ts);
   - friend requests (release 83), 30 days after they were made
     (social/friend-asks.ts);
   - feed events, 14 days after they were made, and a week's time typed,
     two weeks after its week began (social/feed.ts, groups.ts);
   - leaderboard tickets that were never spent, once they have expired
     (a spent ticket is deleted when it is spent, in lb/routes.ts);
   - a report on a leaderboard entry (release 89), 30 days after the
     entry was removed, and any report 180 days after it was made
     (lb/reports.ts);
   - live chats with the founder (plans/live-help.md, L2): a
     conversation and its messages 30 days after its last message
     (chat/routes.ts, sweepChat);
   - messages (release 46): a closed thread 180 days after it closed and
     a signed-out sender's thread 180 days after its last visit, with
     their replies; each day's message counts after two days, and the
     owner's alert counts after a week (messages/routes.ts);
   - a rival's weekly speeds, five weeks after the week began, and the
     record that a week's pairing ran, after eight (social/rival.ts),
     which also pairs everyone waiting for a rival in every run, with
     the owner standing in where nobody else can be paired, and once a
     week ends pairings whose speeds moved apart;
   - the group league's weekly typing (release 67), once its week has
     ended, and anyone's who is in no group in the league
     (social/group-league.ts);
   - the ticker's events (release 72), 16 minutes after their minute
     (totals/routes.ts, which also deletes them with each new event);
   - Most improved's runs (release 54), once their week is older than
     the four weeks before this one (lb/improved.ts), and the weekly
     hour's runs (release 63) the same (lb/hour.ts);
   - a week's places on the weekly leagues' boards, once the week after
     it has ended, and the record that a week was placed, after eight
     weeks (lb/leagues.ts), which also moves and places the leagues in
     the first run of each UTC week;
   - a team's weekly typing (release 65), once its week is older than
     last week, and the row of someone who left a team, once the season
     they left in has ended (social/teams.ts);
   - a shared boss's damage (release 69), each member's part of a week,
     once the week is over (social/shared-boss.ts);
   - a progress link (release 73), once it is past its end, 30 days
     after it was made or last updated (progress/routes.ts);
   - a class (release 75), with its pupils' summaries, 365 days after
     anyone last visited it (social/classes.ts), and a family (release
     70) with its members' summaries, on the same rule (social/
     families.ts);
   - a device's notifications (release 78) once its session has gone,
     and notices held for a gathered notification, sent or dropped
     (push/send.ts);
   - the daily record of leaderboard places, a year after its day
     (lb/history.ts); in the last hours of each UTC day it also writes
     that day's record, which, with a season's honors (lb/honors.ts,
     the top three of each ranked board, once, a week after the season
     closes, kept for good), is one of the two things here that add rows;
   - the R2 objects of deleted accounts, which are swept once more each
     hour for a day after the deletion and then the id is forgotten.

   Each statement removes a bounded batch and the loop stops after a
   bounded number of rounds, so one run can never become a scan that eats
   the database's daily read allowance. Whatever is left is taken next
   hour. */

/* A profile tombstone stops a device that has not heard about a deletion
   from uploading the profile back. A device that has been away for a
   year is no longer a realistic case, and keeping the record forever
   would grow the manifest every device downloads. */
export const TOMBSTONE_TTL_DAYS = 365;

const BATCH = 500;
const MAX_ROUNDS = 20;
const DELETED_USER_RECHECK_MS = DAY_MS;
const MAIL_BUDGET_KEEP_DAYS = 7;
/* Brackets or relays a round: each takes three statements with it. */
const GAMES_BATCH = 50;

/* Delete every R2 object under a prefix. R2 has no cascade and no
   delete-by-prefix, so list and delete in pages. `keep` spares the keys
   it returns true for. */
export async function deletePrefix(env: Env, prefix: string, keep?: (key: string) => boolean): Promise<number> {
  let removed = 0;
  let cursor: string | undefined;
  do {
    const listed = await env.SYNC.list({ prefix, cursor });
    const doomed = listed.objects.map((o) => o.key).filter((k) => !keep || !keep(k));
    if (doomed.length) {
      await env.SYNC.delete(doomed);
      removed += doomed.length;
    }
    cursor = listed.truncated ? listed.cursor : undefined;
  } while (cursor);
  return removed;
}

export const sweepUserPrefix = (env: Env, userId: string) => deletePrefix(env, `u/${userId}/`);

/* Sign-in links that have expired and were used, and those whose expiry
   is more than a day past whether used or not. Reads the expires_at index
   (migration 0005) over expired rows only, and the table holds at most a
   couple of days of links, which MAIL_DAILY_LIMIT bounds. */
export async function sweepExpiredLinks(env: Env, limit: number): Promise<number> {
  const r = await env.DB.prepare(
    `DELETE FROM magic_links WHERE id IN (
       SELECT id FROM magic_links
        WHERE expires_at < ? AND (used_at IS NOT NULL OR expires_at < ?)
        LIMIT ?)`,
  ).bind(nowIso(), isoIn(-DAY_MS), limit).run();
  return r.meta.changes ?? 0;
}

async function inRounds(step: () => Promise<number>): Promise<void> {
  for (let i = 0; i < MAX_ROUNDS; i++) {
    if ((await step()) < BATCH) return;
  }
}

export async function runSweep(env: Env): Promise<void> {
  const now = nowIso();

  await inRounds(() => sweepExpiredLinks(env, BATCH));

  await inRounds(async () => (await env.DB.prepare(
    `DELETE FROM sessions WHERE id IN (SELECT id FROM sessions WHERE expires_at <= ? LIMIT ?)`,
  ).bind(now, BATCH).run()).meta.changes ?? 0);

  const daysAt = Date.now();
  await inRounds(() => sweepActiveDays(env, daysAt, BATCH));

  await inRounds(async () => (await env.DB.prepare(
    `DELETE FROM profile_tombstones WHERE rowid IN
       (SELECT rowid FROM profile_tombstones WHERE deleted_at < ? LIMIT ?)`,
  ).bind(isoIn(-TOMBSTONE_TTL_DAYS * DAY_MS), BATCH).run()).meta.changes ?? 0);

  await inRounds(async () => (await env.DB.prepare(
    `DELETE FROM lb_tickets WHERE nonce IN (SELECT nonce FROM lb_tickets WHERE issued_at < ? LIMIT ?)`,
  ).bind(isoIn(-TICKET_TTL_MS), BATCH).run()).meta.changes ?? 0);

  /* The game boards (lb/games.ts): spent or expired tickets, and the
     Daily's days once three days old. */
  const gamesAt = Date.now();
  await inRounds(() => sweepGameBoards(env, gamesAt, BATCH));
  /* The endless runs' boards (lb/sequences.ts): tickets past their day. */
  await inRounds(() => sweepSeqBoards(env, gamesAt, BATCH));

  /* Reports on leaderboard entries (release 89): 30 days after the entry
     was removed, 180 days after the report was made. */
  const reportsAt = Date.now();
  await inRounds(() => sweepReports(env, reportsAt, BATCH));

  const noticeCutoff = isoIn(-NOTICE_TTL_DAYS * DAY_MS);
  await inRounds(async () => (await env.DB.prepare(
    `DELETE FROM notices WHERE id IN (SELECT id FROM notices WHERE at < ? LIMIT ?)`,
  ).bind(noticeCutoff, BATCH).run()).meta.changes ?? 0);
  /* Duels, a best of three, the duel of the day, group races, brackets and
     relays were deleted 30 days after they began. Since December 16, 2026
     races and duels are kept (the owner); each goes only with the account
     that made it (ON DELETE CASCADE). */
  await env.DB.prepare(`DELETE FROM send_budget WHERE day < ?`)
    .bind(isoIn(-2 * DAY_MS).slice(0, 10)).run();
  /* A day's count of suggestions (release 57), after two days, as the
     sends'. */
  await env.DB.prepare(`DELETE FROM suggest_budget WHERE day < ?`)
    .bind(isoIn(-2 * DAY_MS).slice(0, 10)).run();

  /* The friends feed and friend groups (release 39): an event 14 days
     after it was made (F3), a week's time two weeks after its week
     began. */
  await inRounds(async () => (await env.DB.prepare(
    `DELETE FROM feed_events WHERE id IN (SELECT id FROM feed_events WHERE at < ? LIMIT ?)`,
  ).bind(isoIn(-FEED_TTL_DAYS * DAY_MS), BATCH).run()).meta.changes ?? 0);
  await env.DB.prepare(`DELETE FROM week_time WHERE week < ?`).bind(weekTimeCutoff()).run();
  await sweepPlaces(env);

  await sweepCampWeeks(env);

  await env.DB.prepare(`DELETE FROM mail_budget WHERE day < ?`)
    .bind(isoIn(-MAIL_BUDGET_KEEP_DAYS * DAY_MS).slice(0, 10)).run();
  /* Each day's counts of sign-in links by client network, once the day is
     over (auth/email.ts). */
  await env.DB.prepare(`DELETE FROM mail_networks WHERE day < ?`).bind(nowIso().slice(0, 10)).run();

  /* Messages (release 46): a closed thread 180 days after it closed, a
     signed-out sender's thread 180 days after its last visit, each day's
     message counts after two days, and the owner's alert counts after a
     week. */
  await inRounds(() => sweepMessages(env, BATCH));
  await env.DB.prepare(`DELETE FROM message_budget WHERE day < ?`)
    .bind(isoIn(-2 * DAY_MS).slice(0, 10)).run();
  await env.DB.prepare(`DELETE FROM alert_budget WHERE day < ?`)
    .bind(isoIn(-MAIL_BUDGET_KEEP_DAYS * DAY_MS).slice(0, 10)).run();
  /* Ask the guide (plans/live-help.md, L1): each day's question counts
     after two days, as the message counts. */
  await env.DB.prepare(`DELETE FROM help_counts WHERE day < ?`)
    .bind(isoIn(-2 * DAY_MS).slice(0, 10)).run();
  /* Talk with the founder (L2): a conversation 30 days after its last
     message, with its messages; and the founder marked offline three
     minutes after the desk last said it was open (chat/routes.ts). */
  await sweepChat(env);
  /* Live races (plans/duels-and-live-races.md, B14): a race's results
     and kept logs 30 days after it began. */
  await sweepLive(env);
  await sweepRaceNow(env);
  /* The daily race's reminder (release 542), at 16:17 UTC only. */
  await remindDailyRace(env);
  /* Race this (release 546): the day's notice to each racer whose race
     was raced, at 18 UTC only, and its rows after 30 days. */
  await tellPastRaces(env);
  await sweepRacePast(env);
  /* Open races (release 549): listings a day old. */
  await sweepLiveOpen(env);
  /* What a code is (migration 0129): a race's row, a day past its end. */
  await sweepRaceCodes(env);
  /* A competition's guests, and one a visitor made, 30 days after it
     ends (migration 0133). */
  await sweepCompetitions(env);
  /* Golf matches, 30 days after they end (migration 0132). */
  await sweepGolf(env);
  /* The open track (migration 0131): a row an hour old. */
  await sweepTracks(env);
  /* A camp's room (src/play/camps.ts): the row, a day on. */
  await sweepCampRooms(env);
  /* Words everyone misses (release 53): a day's misses after 15 days,
     once no drill can be built from them. */
  await sweepMisses(env);
  /* Votes with fixed answers (release 71): the marks that an account
     voted, once their vote has closed. The counts stay. */
  await sweepVoteMarks(env);
  /* A quiet ticker (release 72): a minute's event after 16 minutes; the
     next event deletes them too, so this only clears a quiet hour. */
  await sweepTicker(env);
  /* Totals from synced profiles and People like you (release 61): the
     day's answer, worked out at the first sweep of the UTC day. A
     failure here must not stop the deletions below it; the next hour
     tries again. */
  try {
    await buildProfileTotals(env);
  } catch (e) {
    console.error("[guerillatype-api] working out the totals from synced profiles failed; retrying next hour", e);
  }
  /* Most improved (release 54): a run once its week is older than the
     four weeks before this one, when no board can use it. */
  const runsAt = Date.now();
  await inRounds(() => sweepRuns(env, runsAt, BATCH));
  /* Teams (release 65): a week's typing once it is older than last
     week, and the rows of people who left in an earlier season. A
     failure must not stop the deletions below. */
  try {
    await sweepTeams(env, runsAt);
  } catch (e) {
    console.error("[guerillatype-api] the sweep of teams' weekly typing failed; retrying next hour", e);
  }
  /* The weekly hour (release 63): the same horizon. */
  await inRounds(() => sweepHourRuns(env, runsAt, BATCH));
  /* Time typed (release 88): the rows of a day, week, month or year
     that has ended, and the record of a last run a day old. Skill is a
     standing board and is not swept. */
  try {
    await sweepTimeSkill(env, runsAt);
  } catch (e) {
    console.error("[guerillatype-api] the sweep of time typed failed; retrying next hour", e);
  }
  /* Service (release 311): the weeks before last week, the seasons
     before the last, and a clock a few days old. */
  try {
    await sweepService(env, runsAt);
  } catch (e) {
    console.error("[guerillatype-api] the sweep of service points failed; retrying next hour", e);
  }
  /* Run fingerprints (release 246, lb/fairness.ts): the gaps of a
     period that has closed, and fingerprints a year old. */
  try {
    await sweepLogs(env, runsAt);
  } catch (e) {
    console.error("[guerillatype-api] the sweep of run fingerprints failed; retrying next hour", e);
  }
  /* Trades' coins that are due (release 246, social/trading-post.ts). */
  try {
    await sweepArrivals(env, runsAt);
    await sweepExchanges(env, runsAt);
  } catch (e) {
    console.error("[guerillatype-api] the sweep of trades' coins failed; retrying next hour", e);
  }
  /* Weekly leagues (release 55): in the first sweep of each UTC week,
     last week's moves and this week's boards, while last week's runs
     are still kept above; every hour, old places. The week is claimed
     as the placing starts, so a failure after that waits a week and
     the boards that stand are kept. A failure must not stop what
     follows. */
  try {
    await placeLeagues(env, runsAt);
    await sweepLeagues(env, runsAt);
  } catch (e) {
    console.error("[guerillatype-api] the weekly leagues' placing failed", e);
  }
  /* A shared boss (release 69): each member's part of a week once the
     week is over. The marks of the weeks a boss fell stay with the
     group. */
  await sweepBosses(env, runsAt);
  /* A progress link (release 73), once it is past its end; until the
     sweep comes, GET /progress/:code already answers that it has ended. */
  await inRounds(() => sweepProgressLinks(env, BATCH));
  /* A class (release 75) nobody has visited for a year, with its
     pupils' summaries (S.6 A). A few at a time, since each takes its
     pupils with it. */
  await inRounds(async () => (await sweepClasses(env, GAMES_BATCH)) * (BATCH / GAMES_BATCH));
  /* A family (release 70), on the same rule, with its members. */
  await inRounds(async () => (await sweepFamilies(env, GAMES_BATCH)) * (BATCH / GAMES_BATCH));
  /* Notifications (release 78): a device whose session has gone, and
     notices held 15 minutes or more, sent as one or dropped in quiet
     hours. A failure must not stop what follows. */
  try {
    await sweepPush(env, BATCH);
  } catch (e) {
    console.error("[guerillatype-api] the notifications sweep failed; retrying next hour", e);
  }
  /* Friend requests (release 83), 30 days after they were made. */
  await inRounds(() => sweepFriendAsks(env, BATCH));
  /* Friends with the owner (22 November 2026, social/owner-friend.ts):
     the accounts made before, once, in the first sweep after the deploy,
     and never again. A failure must not stop what follows; nothing is
     recorded then, so the next hour tries again. */
  try {
    await befriendEveryone(env);
  } catch (e) {
    console.error("[guerillatype-api] making the accounts friends with the owner failed; retrying next hour", e);
  }

  /* Rank over time (release 36). A failure here must not stop the
     deletions below it; the next hour writes the day again. */
  const nowMs = Date.now();

  /* A rival (release 60): a week's speeds five weeks after it began,
     and the pairing of everyone waiting, every hour since 23 November
     2026 (social/rival.ts); the weekly step runs in the first sweep of
     each UTC week. A failure must not stop what follows; the next hour
     pairs again, and the pairings that stand are kept. */
  try {
    await sweepRivals(env, nowMs);
    await pairRivals(env, nowMs);
  } catch (e) {
    console.error("[guerillatype-api] the pairing of rivals failed", e);
  }
  /* Group against group (release 67): a week's typing once the week
     has ended, and the typing of anyone in no group in the league
     (social/group-league.ts). A failure must not stop what follows. */
  try {
    await sweepGroupLeague(env, nowMs);
  } catch (e) {
    console.error("[guerillatype-api] the group league's sweep failed", e);
  }
  await inRounds(() => sweepPlaceDays(env, nowMs, BATCH));
  /* Starred boards reset (release 95): one notice to each person who
     asked, in the hour after a reset. */
  /* Open duels (release 97): a closed one's notice to its maker. */
  try {
    await sweepOpenDuels(env);
  } catch (e) {
    console.error("[guerillatype-api] the open duels' sweep failed", e);
  }
  try {
    await notifyResets(env, nowMs);
  } catch (e) {
    console.error("[guerillatype-api] the starred boards' notices failed", e);
  }
  /* The rating (release 578, lb/rating.ts): once, this season's runs
     already on the rated boards are filled into the rating. A failure
     after the job is claimed leaves what was filled; the runs posted
     since count as they arrive. */
  try {
    await fillSeasonFromBoards(env, "fill-578", nowMs);
    /* Release 579 rates the tests, punctuation and numbers, and code:
       their bests this season join the same way. */
    await fillSeasonFromBoards(env, "fill-579", nowMs);
  } catch (e) {
    console.error("[guerillatype-api] filling the rating from the boards failed", e);
  }
  /* Release 580: a season that has closed is worked out a last time and
     frozen with its places; then, each Monday, the season is worked out
     again with what its results say about each text's difficulty. Each
     is claimed as it starts, so a failure waits for the next turn. */
  try {
    await closeRatingSeason(env, nowMs);
    await weeklyRecompute(env, nowMs);
  } catch (e) {
    console.error("[guerillatype-api] the rating's recompute failed", e);
  }
  /* Season honors (release 270, lb/honors.ts): the top three of each
     ranked board, once, in the first sweep a week after a season
     closes. A failure records nothing, so the next hour tries again. */
  try {
    await closeSeason(env, nowMs);
  } catch (e) {
    console.error("[guerillatype-api] recording the season's honors failed; retrying next hour", e);
  }
  if (new Date(nowMs).getUTCHours() >= RECORD_FROM_HOUR) {
    try {
      await recordPlaces(env, nowMs);
    } catch (e) {
      console.error("[guerillatype-api] recording the day's leaderboard places failed; retrying next hour", e);
    }
  }

  /* Deleted accounts. auth/routes.ts deleteAccount sweeps the prefix
     itself, and an upload that lands afterwards removes its own object
     (sync/routes.ts, push). This is the backstop for the cases neither
     can cover: the Worker stopped between the two steps, R2 failed, or
     an upload could not reach D1 to find out its account was gone. A
     day of hourly passes outlasts any upload that was in flight. */
  const { results } = await env.DB.prepare(
    `SELECT id, deleted_at FROM deleted_users ORDER BY deleted_at LIMIT 100`,
  ).all<{ id: string; deleted_at: string }>();
  const expiredBefore = isoIn(-DELETED_USER_RECHECK_MS);
  for (const row of results ?? []) {
    try {
      await sweepUserPrefix(env, row.id);
      if (row.deleted_at < expiredBefore) {
        await env.DB.prepare(`DELETE FROM deleted_users WHERE id = ?`).bind(row.id).run();
      }
    } catch (e) {
      console.error("[guerillatype-api] sweep of a deleted account's objects failed; retrying next hour", e);
    }
  }
}
