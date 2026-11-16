-- Notifications on people's devices (release 78; plans/boards.md,
-- "Release 78, notifications on people's devices"; src/push/).
--
-- One row a device that turned notifications on: the address its
-- browser's push service gave it, the device's public key and secret
-- (the message is encrypted for them, so the push service cannot read
-- it), the switches it chose (JSON: the five groups of P.1 and the
-- owner's own, social/push-rules.js), its quiet hours (minutes after
-- midnight) and its time zone, and P.4's state: when it was last told
-- (ms) and how many notices are held for the next notification. Nothing
-- a notice said is kept here.
--
-- A row belongs to the session that turned it on, and goes with it:
-- signing out of the device, Sign out everywhere, the session's expiry
-- and the account's deletion each delete it (src/push/store.ts, and the
-- foreign keys below). Turning notifications off on the device deletes
-- it, and so does a push service that answers that the device is gone.
-- Also made on first use (src/push/store.ts), as the others are.
--
-- 0046 to 0048 are left for the releases built beside this one on their
-- own branches (0042 is held for release 70).

CREATE TABLE IF NOT EXISTS push_devices (
  endpoint   TEXT PRIMARY KEY,
  user_id    TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  session_id TEXT NOT NULL UNIQUE REFERENCES sessions(id) ON DELETE CASCADE,
  p256dh     TEXT NOT NULL,
  auth       TEXT NOT NULL,
  kinds      TEXT NOT NULL,
  quiet_on   INTEGER NOT NULL,
  quiet_from INTEGER NOT NULL,
  quiet_to   INTEGER NOT NULL,
  tz         TEXT,
  tz_offset  INTEGER NOT NULL DEFAULT 0,
  last_at    INTEGER NOT NULL DEFAULT 0,
  held       INTEGER NOT NULL DEFAULT 0,
  created_at TEXT NOT NULL
) WITHOUT ROWID;

CREATE INDEX IF NOT EXISTS idx_push_devices_user ON push_devices(user_id);
CREATE INDEX IF NOT EXISTS idx_push_devices_held ON push_devices(held) WHERE held > 0;
