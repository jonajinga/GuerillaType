-- Public profiles and badges (M4).
--
-- The server never reads sync blobs. A public profile is a SUMMARY the
-- person's own browser publishes on purpose, from the Account card, with
-- PUT /me/public, and withdraws with DELETE /me/public, which deletes the
-- row. No row, no public profile: nothing is public by default.
--
-- `summary` is JSON the Worker has already validated and clamped
-- (src/profile/routes.ts): numbers only, no free text, no profile name.
-- `profile_id` names which of the person's profiles was published, so the
-- browser that publishes knows which one it is; it is never shown.

CREATE TABLE public_profiles (
  user_id    TEXT PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  profile_id TEXT NOT NULL,
  summary    TEXT NOT NULL,
  updated_at TEXT NOT NULL
);

-- Badges granted by hand (the Contributor badge:
--   wrangler d1 execute guerillatype --remote --command
--   "INSERT INTO user_badges (user_id, badge, granted_at) VALUES ('<id>', 'contributor', '<iso>')")
-- The Early adopter badge is not stored: it is worked out from the
-- account's creation time and the EARLY_ADOPTER_BEFORE var. Only badge ids
-- the Worker knows are ever shown, so a mistyped row stays private.
CREATE TABLE user_badges (
  user_id    TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  badge      TEXT NOT NULL,
  granted_at TEXT NOT NULL,
  PRIMARY KEY (user_id, badge)
);
