-- The yearly campaign's state, set from the owner's desk
-- (src/support/routes.ts). One row, id 1: "auto" follows the dates,
-- "open" and "closed" override them. No row reads as "auto". The Worker
-- also makes this table on first use, so it is IF NOT EXISTS.
CREATE TABLE IF NOT EXISTS support_state (
  id    INTEGER PRIMARY KEY CHECK (id = 1),
  state TEXT NOT NULL CHECK (state IN ('auto', 'open', 'closed')),
  at    TEXT NOT NULL
);
