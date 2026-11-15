-- Numbered 0020 (15 November 2026): release 41b, "Your picture and your
-- name" (plans/boards.md, "Accounts keep more, and fewer words about
-- privacy" and "Releases 41a to 41c"). 0021 is release 41c's.
--
-- Additive only, so the Worker that is running keeps working between
-- this migration and the deploy of the Worker that reads it.
--
-- pic: the account's picture, as its id from the site's own drawings and
-- pictures ("m:head:grin:teal", "bg:twilight"), never an upload, so
-- nothing needs moderating. The browser sends it when it changes and
-- after sign-in (PUT /me/picture). Friends see it always, wherever a
-- friend is shown, and never anyone either of the two has blocked; to
-- everyone else the picture is still the public profile's, shown only
-- while that page is on (public_profiles.pic, migration 0015), as
-- before. NULL until the browser has sent one, which then falls back to
-- the public profile's; "" for none, the letter disc. It goes with the
-- account's row when the account is deleted.

ALTER TABLE users ADD COLUMN pic TEXT;
