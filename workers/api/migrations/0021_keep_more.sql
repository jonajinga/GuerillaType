-- Numbered 0021 (15 November 2026): 0020 went to release 41b.
-- Accounts keep more (release 41c; plans/boards.md, "Accounts keep more,
-- and fewer words about privacy" and "Releases 41a to 41c").
--
-- Additive only, so the Worker that is running keeps working between
-- this migration and the deploy of the Worker that reads it.
--
-- What is new, and where the bytes are. Each row indexes one R2 object
-- under the account's prefix u/<user>/, which account deletion sweeps
-- (auth/routes.ts, deleteAccount; src/sweep.ts), and every row goes with
-- the account (ON DELETE CASCADE).

-- The account's own things, one compressed copy per device of what that
-- device knows: the person's word lists, the keys that delete their
-- short links, and the list of their own texts with each one's title.
-- Like a profile's copies (profile_blobs), each device writes only its
-- own object and the browsers fold the copies together; the server never
-- reads them. R2 key: u/<user>/a/<device>.json.gz
CREATE TABLE account_blobs (
  user_id    TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  device_id  TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  bytes      INTEGER NOT NULL,
  PRIMARY KEY (user_id, device_id)
);

-- The words of a person's own texts, one object per text, shared by the
-- account's devices. `chars` is counted by the server from what it was
-- sent, and is what the caps are held to: 100,000 a text and 1,000,000
-- an account (sync/keep.ts). Nothing here names the text: its title is
-- in the account's copies above. R2 key: u/<user>/t/<text>.json.gz
CREATE TABLE account_texts (
  user_id    TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  text_id    TEXT NOT NULL,
  chars      INTEGER NOT NULL,
  bytes      INTEGER NOT NULL,
  updated_at TEXT NOT NULL,
  PRIMARY KEY (user_id, text_id)
);

-- The keystroke replay of each personal best, per profile. A replay whose
-- run is no longer a best is deleted by the browser that saw it beaten.
-- Under the profile's prefix, so deleting the profile deletes them.
-- R2 key: u/<user>/p/<profile>/r/<run>.json.gz
CREATE TABLE best_replays (
  user_id    TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  profile_id TEXT NOT NULL,
  run_id     TEXT NOT NULL,
  bytes      INTEGER NOT NULL,
  updated_at TEXT NOT NULL,
  PRIMARY KEY (user_id, profile_id, run_id)
);

-- A profile taken out of the account with Keep on this device only
-- (41c.1), rather than deleted: the other devices keep their copy, on
-- that device only, instead of deleting it.
ALTER TABLE profile_tombstones ADD COLUMN kept INTEGER NOT NULL DEFAULT 0;

-- The account's revision (migration 0009) changes with anything the
-- manifest lists, so these tables move it too.
CREATE TRIGGER account_blobs_rev_insert AFTER INSERT ON account_blobs
BEGIN
  UPDATE users SET sync_rev = lower(hex(randomblob(8))) WHERE id = NEW.user_id;
END;
CREATE TRIGGER account_blobs_rev_update AFTER UPDATE ON account_blobs
BEGIN
  UPDATE users SET sync_rev = lower(hex(randomblob(8))) WHERE id IN (OLD.user_id, NEW.user_id);
END;
CREATE TRIGGER account_blobs_rev_delete AFTER DELETE ON account_blobs
BEGIN
  UPDATE users SET sync_rev = lower(hex(randomblob(8))) WHERE id = OLD.user_id;
END;
CREATE TRIGGER account_texts_rev_insert AFTER INSERT ON account_texts
BEGIN
  UPDATE users SET sync_rev = lower(hex(randomblob(8))) WHERE id = NEW.user_id;
END;
CREATE TRIGGER account_texts_rev_update AFTER UPDATE ON account_texts
BEGIN
  UPDATE users SET sync_rev = lower(hex(randomblob(8))) WHERE id IN (OLD.user_id, NEW.user_id);
END;
CREATE TRIGGER account_texts_rev_delete AFTER DELETE ON account_texts
BEGIN
  UPDATE users SET sync_rev = lower(hex(randomblob(8))) WHERE id = OLD.user_id;
END;
CREATE TRIGGER best_replays_rev_insert AFTER INSERT ON best_replays
BEGIN
  UPDATE users SET sync_rev = lower(hex(randomblob(8))) WHERE id = NEW.user_id;
END;
CREATE TRIGGER best_replays_rev_update AFTER UPDATE ON best_replays
BEGIN
  UPDATE users SET sync_rev = lower(hex(randomblob(8))) WHERE id IN (OLD.user_id, NEW.user_id);
END;
CREATE TRIGGER best_replays_rev_delete AFTER DELETE ON best_replays
BEGIN
  UPDATE users SET sync_rev = lower(hex(randomblob(8))) WHERE id = OLD.user_id;
END;
