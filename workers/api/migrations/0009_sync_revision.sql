-- A revision stamp per account, so an unchanged sync manifest costs one read.
--
-- GET /sync lists every blob and every tombstone an account has: up to a
-- few hundred rows read for each request. A client asks every few minutes
-- and after every change, and almost every answer is the same as the one
-- before. An account hammering the per-account rate limit all day could
-- read more rows than D1's free daily allowance on its own.
--
-- So each account carries a revision: an opaque value that changes
-- whenever anything GET /sync reports changes. The client sends back the
-- revision it last saw (GET /sync?rev=...), and when it is still current
-- the answer is "unchanged", decided from the row the session lookup has
-- already read (src/auth/session.ts). Nothing else is read.
--
-- The revision is moved by TRIGGERS, not by the request handlers. The
-- manifest is built from exactly two tables, and every write to either of
-- them, from any code path (an upload, a profile deletion, a tombstone
-- cleared by resurrect=1, the per-account tombstone bound, the hourly
-- sweep of year-old tombstones, a cascade, a statement somebody adds next
-- year), fires one of these in the same transaction as the write itself.
-- A change can therefore never be committed without its new revision, and
-- two writers can never leave a revision that predates either of them:
-- there is no read-modify-write of the stamp to race.
--
-- The value is random, not a counter. Equality is all a client ever
-- checks, and a counter can repeat: a database restored to an earlier
-- point (D1 Time Travel) would count up to the same number again over
-- different content, and a client holding that number would be told
-- "unchanged" about a manifest it has never seen. 64 random bits do not
-- repeat.
--
-- '' means "no revision": an account created after this migration that
-- has not changed anything yet. The server never answers "unchanged" to
-- it, so such an account simply gets the full (empty) manifest.

ALTER TABLE users ADD COLUMN sync_rev TEXT NOT NULL DEFAULT '';
UPDATE users SET sync_rev = lower(hex(randomblob(8)));

CREATE TRIGGER profile_blobs_rev_insert AFTER INSERT ON profile_blobs
BEGIN
  UPDATE users SET sync_rev = lower(hex(randomblob(8))) WHERE id = NEW.user_id;
END;

CREATE TRIGGER profile_blobs_rev_update AFTER UPDATE ON profile_blobs
BEGIN
  UPDATE users SET sync_rev = lower(hex(randomblob(8))) WHERE id IN (OLD.user_id, NEW.user_id);
END;

CREATE TRIGGER profile_blobs_rev_delete AFTER DELETE ON profile_blobs
BEGIN
  UPDATE users SET sync_rev = lower(hex(randomblob(8))) WHERE id = OLD.user_id;
END;

CREATE TRIGGER profile_tombstones_rev_insert AFTER INSERT ON profile_tombstones
BEGIN
  UPDATE users SET sync_rev = lower(hex(randomblob(8))) WHERE id = NEW.user_id;
END;

CREATE TRIGGER profile_tombstones_rev_update AFTER UPDATE ON profile_tombstones
BEGIN
  UPDATE users SET sync_rev = lower(hex(randomblob(8))) WHERE id IN (OLD.user_id, NEW.user_id);
END;

CREATE TRIGGER profile_tombstones_rev_delete AFTER DELETE ON profile_tombstones
BEGIN
  UPDATE users SET sync_rev = lower(hex(randomblob(8))) WHERE id = OLD.user_id;
END;
