-- The kept rank (plans/ranks-and-honors.md, phase 2; src/social/ranks.ts
-- and src/assets/js/engine/rank.js).
--
-- A rank is earned and kept: ten qualifying runs at its first level or
-- above earn it, and it is never lost. The account service keeps each
-- account's highest rank here, and, for the ranks above it, how many
-- runs it has counted toward each. Two things raise it: a ranked run the
-- service replayed (src/lb/time-skill.ts, recordSkill) and the rank the
-- person's own devices report (PUT /me/rank), the higher of the two
-- winning. Nothing lowers it.
--
--   rank_no     1 (Recruit) to 12 (Legend), as engine/rank.js numbers them
--   held        JSON, { "<rank number>": runs counted, 1 to 9 }, for the
--               ranks above rank_no only
--   updated_at  when it last rose or counted a run
--
-- Safe on live data. One new table, created only if it is not there,
-- and nothing existing is changed. The Worker also makes the table on
-- first use (src/social/ranks.ts, ensureKeptRanks), so a Worker deployed
-- before this runs answers as it should.
--
-- The backfill, in SQL, so that nobody loses a rank in the change: every
-- account with a level today (the level the service measured from its
-- ranked runs, else the level its public page published, the same two
-- sources and the same order that ranks beside codenames have used
-- since migration 0061) is given the rank of that level, once. The service
-- keeps no highest level ever (lb_skill holds each track's level now, and
-- the public page the level now), so the best of an account's tracks stands
-- in for it; a person's device, which keeps its peak, reports the rest
-- (PUT /me/rank). The
-- bands below are engine/rank.js's RANKS, and workers/api/test/ranks.test.ts
-- holds this statement to them for every level. INSERT OR IGNORE, so
-- running it again, or an account that already has a row, changes
-- nothing. An account with no level here (new, or one that only ever
-- typed on its own device) has no row until its first ranked run or its
-- device's first report, and until then its rank is the level's own, as
-- it was.
CREATE TABLE IF NOT EXISTS kept_ranks (
  user_id TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  rank_no INTEGER NOT NULL,
  held TEXT NOT NULL DEFAULT '{}',
  updated_at TEXT NOT NULL
) WITHOUT ROWID;

INSERT OR IGNORE INTO kept_ranks (user_id, rank_no, held, updated_at)
SELECT id,
       CASE WHEN lvl >= 32 THEN 12 WHEN lvl >= 26 THEN 11 WHEN lvl >= 22 THEN 10 WHEN lvl >= 19 THEN 9
            WHEN lvl >= 17 THEN 8 WHEN lvl >= 15 THEN 7 WHEN lvl >= 13 THEN 6 WHEN lvl >= 11 THEN 5
            WHEN lvl >= 9 THEN 4 WHEN lvl >= 7 THEN 3 WHEN lvl >= 5 THEN 2 ELSE 1 END,
       '{}',
       strftime('%Y-%m-%dT%H:%M:%fZ', 'now')
  FROM (
    SELECT u.id AS id,
           COALESCE(
             (SELECT MAX(COALESCE(s.level, 1 + CAST(s.wpm / 5 AS INTEGER))) FROM lb_skill s WHERE s.user_id = u.id),
             CAST(json_extract(p.summary, '$.skill.level') AS INTEGER)
           ) AS lvl
      FROM users u LEFT JOIN public_profiles p ON p.user_id = u.id
  )
 WHERE lvl >= 1;
