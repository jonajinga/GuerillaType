-- IndexNow (src/indexnow.ts). One row, id 1: through is the newest
-- change time already sent to IndexNow, day and sent the count for the
-- UTC day. No row means nothing was ever sent. Also made on first use
-- by the Worker, so it is IF NOT EXISTS.
CREATE TABLE IF NOT EXISTS indexnow_state (
  id      INTEGER PRIMARY KEY CHECK (id = 1),
  through TEXT NOT NULL,
  day     TEXT NOT NULL,
  sent    INTEGER NOT NULL
);
