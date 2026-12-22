-- Migration 0112 (release 612d): the two ranks an account has.
--
-- rank_no stays what it was, the rank by practice that friends see, and
-- no statement here changes one. Beside it:
--   proven_no, proven_held  the rank that ranked runs this service
--       replayed have earned, by the same ten runs, and the runs toward
--       the next. Ranked boards, duels and live races show this one.
--   told_no, shows_at  a higher rank the person's own devices report,
--       and when (ms) it becomes the rank others see.
-- See src/social/ranks.ts.
ALTER TABLE kept_ranks ADD COLUMN proven_no INTEGER NOT NULL DEFAULT 0;
ALTER TABLE kept_ranks ADD COLUMN proven_held TEXT NOT NULL DEFAULT '{}';
ALTER TABLE kept_ranks ADD COLUMN told_no INTEGER NOT NULL DEFAULT 0;
ALTER TABLE kept_ranks ADD COLUMN shows_at INTEGER NOT NULL DEFAULT 0;

-- An account with no row showed the rank of the level it had: the one
-- measured here, else the one on its public page. It keeps that rank,
-- in a row. The bands are engine/rank.js's; ranks.test.ts holds both
-- statements to them.
INSERT OR IGNORE INTO kept_ranks (user_id, rank_no, held, updated_at)
SELECT id,
       CASE WHEN lvl >= 51 THEN 17 WHEN lvl >= 45 THEN 16 WHEN lvl >= 41 THEN 15 WHEN lvl >= 38 THEN 14
            WHEN lvl >= 35 THEN 13 WHEN lvl >= 32 THEN 12 WHEN lvl >= 26 THEN 11 WHEN lvl >= 22 THEN 10
            WHEN lvl >= 19 THEN 9 WHEN lvl >= 17 THEN 8 WHEN lvl >= 15 THEN 7 WHEN lvl >= 13 THEN 6
            WHEN lvl >= 11 THEN 5 WHEN lvl >= 9 THEN 4 WHEN lvl >= 7 THEN 3 WHEN lvl >= 5 THEN 2 ELSE 1 END,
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

-- The proven rank starts from the best level measured here.
UPDATE kept_ranks SET proven_no = (
  SELECT CASE WHEN lvl >= 51 THEN 17 WHEN lvl >= 45 THEN 16 WHEN lvl >= 41 THEN 15 WHEN lvl >= 38 THEN 14
              WHEN lvl >= 35 THEN 13 WHEN lvl >= 32 THEN 12 WHEN lvl >= 26 THEN 11 WHEN lvl >= 22 THEN 10
              WHEN lvl >= 19 THEN 9 WHEN lvl >= 17 THEN 8 WHEN lvl >= 15 THEN 7 WHEN lvl >= 13 THEN 6
              WHEN lvl >= 11 THEN 5 WHEN lvl >= 9 THEN 4 WHEN lvl >= 7 THEN 3 WHEN lvl >= 5 THEN 2 ELSE 1 END
    FROM (SELECT MAX(COALESCE(s.level, 1 + CAST(s.wpm / 5 AS INTEGER))) AS lvl FROM lb_skill s WHERE s.user_id = kept_ranks.user_id))
 WHERE EXISTS (SELECT 1 FROM lb_skill s WHERE s.user_id = kept_ranks.user_id);
