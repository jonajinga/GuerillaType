-- Deleted profiles.
--
-- Everything else about sync is "each device writes its own object". A
-- deletion cannot be written that way: it is the absence of objects, and
-- a device that has not heard about it would bring the profile back the
-- next time it uploads. So the one thing the server records about a
-- profile is that it was deleted, and when.
--
-- One row per deleted profile. An upload to a profile with a row here is
-- refused with 409 unless the client says it holds work newer than the
-- deletion (resurrect=1), which removes the row. Rows go when the account
-- does.

CREATE TABLE profile_tombstones (
  user_id    TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  profile_id TEXT NOT NULL,
  deleted_at TEXT NOT NULL,
  PRIMARY KEY (user_id, profile_id)
);
