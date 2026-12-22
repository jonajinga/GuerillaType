-- A daily count on the sign-in route, and the race tables tidied
-- (release 612).
--
-- mail_networks: how many sign-in links a client network asked for on a
--   UTC day, under a keyed hash of its address and the day, never the
--   address. Deleted once the day is over (src/sweep.ts).
CREATE TABLE mail_networks (
  day TEXT NOT NULL,
  who TEXT NOT NULL,
  n   INTEGER NOT NULL,
  PRIMARY KEY (day, who)
) WITHOUT ROWID;

-- The race tables name only accounts that are there (src/live/forget.ts).
DELETE FROM race_past WHERE user_id NOT IN (SELECT id FROM users);
DELETE FROM live_open WHERE maker_id NOT IN (SELECT id FROM users);
UPDATE race_past SET ghosts = json_set(ghosts, '$.recs', (
    SELECT json_group_array(json(r.value)) FROM json_each(ghosts, '$.recs') r
     WHERE json_extract(r.value, '$.user_id') IN (SELECT id FROM users)))
 WHERE json_valid(ghosts) AND EXISTS (SELECT 1 FROM json_each(ghosts, '$.recs') r
     WHERE json_extract(r.value, '$.user_id') NOT IN (SELECT id FROM users));
UPDATE race_now SET recs = (
    SELECT json_group_array(json(r.value)) FROM json_each(recs) r
     WHERE json_extract(r.value, '$.user_id') IN (SELECT id FROM users))
 WHERE json_valid(recs) AND EXISTS (SELECT 1 FROM json_each(recs) r
     WHERE json_extract(r.value, '$.user_id') NOT IN (SELECT id FROM users));
