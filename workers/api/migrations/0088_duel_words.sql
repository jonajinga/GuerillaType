-- Duels on the run just typed (plans/duels-and-live-races.md, D5;
-- src/social/open-duels.ts and src/social/duels.ts).
--
-- A run typed on a plain words test, 10, 25, 50 or 100 words, every word
-- in the site's own frozen list, can be the duel itself, with no second
-- run. The browser sends the run's words as numbers, each one a place in
-- that list (engine/word-numbers.js), with its keystroke log. The service
-- builds the text from the numbers, replays the log against it and keeps
-- what its replay gives.
--
-- open_duels.words and duels.words: the text of such a duel as a JSON
--   array of those numbers, or null for a duel whose text is its board's
--   own text for its seed, as every duel was before. Where a row has
--   words, the text is the words, and the seed (0) is not used. Numbers
--   only: no word of text is stored or sent. Kept as long as the duel
--   is, and deleted with it.
ALTER TABLE open_duels ADD COLUMN words TEXT;
ALTER TABLE duels ADD COLUMN words TEXT;
