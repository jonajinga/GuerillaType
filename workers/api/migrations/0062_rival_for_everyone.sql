-- A rival for everyone (23 November 2026; plans/boards.md, "A rival for
-- everyone"; src/social/rival.ts).
--
-- The owner: "it should pair them with someone no matter what", and
-- "Even if it's just me they pair with as a fallback." When nobody else
-- can be paired with a person who turned on Find me a rival, the site's
-- owner (OWNER_ACCOUNT) stands in as their rival: one row here for each
-- such person. The owner can stand in for any number at once, so this
-- is apart from rival_pairs, where each person has one rival. A row
-- goes when a person is paired, when the person turns the switch off or
-- ends it, when either blocks the other, and with the account.
--
-- day: the last day the owner typed, as the owner's own device dates
-- it, sent only while the owner stands in for someone (PUT /rival/day).
--
-- Additive only, and the Worker makes the table itself on first use if
-- this has not run yet, so it is IF NOT EXISTS.
CREATE TABLE IF NOT EXISTS rival_standins (
  user_id  TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  at       TEXT NOT NULL,
  day      TEXT
);

-- On unless turned off (the owner, 23 November 2026: "turn on all
-- notifications and all features as default and then let people turn
-- them off as they wish"). Find me a rival is on for every account,
-- those made before this migration included, unless the account has a
-- row here: one for each account that turned it off. rival_optins keeps
-- the rest of a person's state (the last rival, the "ended" mark, the
-- day typed), made when first needed; its rows no longer mean on.
CREATE TABLE IF NOT EXISTS rival_optouts (
  user_id  TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  at       TEXT NOT NULL
);
