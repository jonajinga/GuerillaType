-- What a person's picture wears (src/social/worn.ts), beside the picture
-- (users.pic, 0020) and the country flag (users.flag, 0067).
--
-- Additive only, so the Worker that is running keeps working between this
-- migration and the deploy of the Worker that reads it; until it runs,
-- PUT /me/worn answers that it is not ready and no answer carries it.
--
-- worn: the ids of the things worn, a JSON list from the Shop's own
-- catalog, sent by the browser while Show what I wear is on (it starts
-- on). NULL until sent; "" for nothing worn or the switch off. Every
-- answer that carries the person's picture carries the list beside it,
-- but only the things trade_holdings shows the account holds. It goes
-- with the account's row when the account is deleted.

ALTER TABLE users ADD COLUMN worn TEXT;
