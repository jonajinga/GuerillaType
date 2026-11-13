-- Passkeys (WebAuthn) as a sign-in method (release 28; src/auth/passkey.ts).
--
-- A passkey is ADDED to an account that already exists, by someone
-- signed in (the owner's decision of 13 November 2026): every account
-- keeps its email address, so the emailed link is the way back when a
-- device is lost. At most ten per account.
--
-- Only what verifying a sign-in needs is kept: the credential's id, its
-- public key (which is public), the signature counter, a name worked
-- out from the browser ("Chrome on Windows"; never typed), and when it
-- was added and last used. The private key never leaves the device.
--
-- src/auth/passkey.ts also makes both tables on first use, since
-- migrations are applied by hand.

CREATE TABLE IF NOT EXISTS passkeys (
  id           TEXT PRIMARY KEY,   -- the credential id, base64url
  user_id      TEXT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  public_key   TEXT NOT NULL,      -- SubjectPublicKeyInfo, base64url
  alg          INTEGER NOT NULL,   -- COSE: -7 (ES256) or -257 (RS256)
  counter      INTEGER NOT NULL DEFAULT 0,
  name         TEXT NOT NULL,
  created_at   TEXT NOT NULL,
  last_used_at TEXT
);
CREATE INDEX IF NOT EXISTS idx_passkeys_user ON passkeys(user_id);

-- A challenge that has been answered, until it would have expired
-- anyway, so the same answer cannot be sent twice.
CREATE TABLE IF NOT EXISTS passkey_used (
  id         TEXT PRIMARY KEY,     -- sha256(challenge)
  expires_at TEXT NOT NULL
);
