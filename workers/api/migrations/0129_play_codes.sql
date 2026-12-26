-- What a code is (src/play/codes.ts; plans/racing.md, section 3): one row
-- for each race, and for each competition, so one lookup says which kind
-- of thing stands behind the address /d/<code>, who made it, and when it
-- ends.
--
-- Additive only, so the Worker that is running keeps working between this
-- migration and the deploy of the Worker that reads it: until it runs, a
-- race is made as before and GET /codes/<code> answers from open_duels,
-- as it does for every race made before this.
--
-- code: the code itself, as open_duels has it for a race.
-- kind: 'race' or 'competition'. Checked in code, not by a CHECK, so a
--   kind can be added without a new table.
-- maker_id: the account that made it; NULL for one made with no account.
-- guest: for one made with no account, the hash of that visit's token;
--   never an address, and never shown.
-- created_at, ends_at: as open_duels names them. The nightly sweep takes
--   a visitor's row out within a day of ends_at; a competition's row lives
--   as long as the competition is kept.
CREATE TABLE IF NOT EXISTS play_codes (
  code       TEXT PRIMARY KEY,
  kind       TEXT NOT NULL,
  maker_id   TEXT NULL REFERENCES users(id) ON DELETE CASCADE,
  guest      TEXT NULL,
  created_at TEXT NOT NULL,
  ends_at    TEXT NOT NULL
) WITHOUT ROWID;
CREATE INDEX IF NOT EXISTS play_codes_ends ON play_codes (ends_at);
CREATE INDEX IF NOT EXISTS play_codes_maker ON play_codes (maker_id);

-- A code is one thing. A race's code stands in both tables by design: it
-- is drawn for its open duel, and noted here when its room is made. Any
-- other kind's code must be in neither table when it is written, and no
-- open duel may take a code another kind holds. Each refusal reads as the
-- UNIQUE failure the code that draws a code already tries again on.
CREATE TRIGGER IF NOT EXISTS play_codes_not_a_duel BEFORE INSERT ON play_codes
WHEN NEW.kind != 'race' AND EXISTS (SELECT 1 FROM open_duels WHERE code = NEW.code)
BEGIN SELECT RAISE(ABORT, 'UNIQUE constraint failed: play_codes.code'); END;
CREATE TRIGGER IF NOT EXISTS open_duels_not_a_play_code BEFORE INSERT ON open_duels
WHEN EXISTS (SELECT 1 FROM play_codes WHERE code = NEW.code AND kind != 'race')
BEGIN SELECT RAISE(ABORT, 'UNIQUE constraint failed: open_duels.code'); END;
