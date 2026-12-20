-- The rating's old tables (release 580; plans/rating-and-competition.md, P1).
--
-- rating_texts held the best speed on each text under the rule before
-- release 578, and rating_public a switch unread since November 23,
-- 2026 (opt_outs holds Show my rating). No Worker since release 580
-- reads or writes either, so deploy that Worker first and apply this
-- after it.
DROP TABLE IF EXISTS rating_texts;
DROP TABLE IF EXISTS rating_public;
