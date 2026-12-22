-- The release number a message was sent from (release 617).
--
-- The contact form sends the number of the release the page was built as,
-- which may be older than the newest. It is a short whole number, or NULL
-- when the page had none or sent something else. Only the desk shows it.
--
-- Additive: one new column. It goes with the message.

ALTER TABLE messages ADD COLUMN site_release INTEGER;
