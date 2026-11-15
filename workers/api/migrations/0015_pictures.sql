-- Pictures (release 38, plans/boards.md, A1 to A10).
--
-- Numbered 0015 because release 35's inbox migration (0014_inbox.sql)
-- ships first and takes 0014. Nothing reads the number; wrangler applies
-- the files in order, and this one depends on none after 0006.
--
-- Additive only, so the Worker that is running keeps working between
-- this migration and the deploy of the Worker that reads it.
--
-- pic: the picture a person chose, as its id from the site's own
-- drawings and pictures ("m:head:grin:teal", "bg:twilight"), never an
-- upload, so nothing needs moderating. It is published with the public
-- profile's summary (PUT /me/public) and lives on that profile's row, so
-- it is public exactly while the profile is (A10): turning the profile
-- off deletes the row and the picture with it. NULL for none, and for
-- every row published before this release; such a person shows as the
-- letter disc until their browser publishes again.

ALTER TABLE public_profiles ADD COLUMN pic TEXT;
