-- A person's body (src/social/body.ts), beside the picture (users.pic,
-- 0020) and what it wears (users.worn, 0119).
--
-- Additive only, so the Worker that is running keeps working between this
-- migration and the deploy of the Worker that reads it; until it runs,
-- PUT /me/body answers that it is not ready and no answer carries it.
--
-- body: one short value, 64 characters at most, such as
-- "b1:oak:kkkkk:moss:-:-:ready" (lib/og/body-record.js): a build, a
-- shape, a coat, a second color, a stance, each from the site's own
-- lists and never free text. NULL until a body is chosen, and NULL again
-- for the plain body or while Show what I wear is off. Every answer that
-- carries the person's picture carries it beside the picture. It goes
-- with the account's row when the account is deleted.

ALTER TABLE users ADD COLUMN body TEXT;
