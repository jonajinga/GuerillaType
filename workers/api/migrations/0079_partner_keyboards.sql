-- Keyboards made with partners (release 306, WQ8; plans/wave-quarters.md;
-- src/social/partner-keyboards.ts).
--
-- Additive: one new table, nothing else touched. 0078 is on other
-- branches. Until this runs, the list of partner keyboards is empty and
-- the Trading Post works as before.
--
-- partner_keyboards: one row for each keyboard a partner maker has made
--   with the site, added by the owner from the desk. definition is the
--   whole keyboard as JSON, checked against art/keyboards/schema.json
--   before it is kept (its id, name, maker, form, case, keycaps, grade
--   and price); grade is its grade (standard, rare or unique, which sets
--   its price, 50, 150 or 400 GuerillaCoin); active is 1 while it is on
--   sale and 0 once retired. A retired keyboard stays here, and stays
--   owned, sold back and traded by everyone who has it; it is only no
--   longer sold. added is when the owner added it.
--
-- Partner definitions are data in this table only, never in the
-- repository or the built site.
CREATE TABLE IF NOT EXISTS partner_keyboards (
  id         TEXT PRIMARY KEY,
  definition TEXT NOT NULL,
  grade      TEXT NOT NULL CHECK (grade IN ('standard', 'rare', 'unique')),
  active     INTEGER NOT NULL DEFAULT 1 CHECK (active IN (0, 1)),
  added      TEXT NOT NULL
) WITHOUT ROWID;
