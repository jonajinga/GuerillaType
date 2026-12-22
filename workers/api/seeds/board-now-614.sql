-- Three posts corrected after releases 614 and 617, for a board that already
-- has board-now.sql as it was in release 613. One post was Planned and is Live.
-- Each is matched by its board, title, whole text, status and the time it was
-- made, so a post that was edited since is left alone. Safe to apply twice.
-- In workers/api:
--   npx wrangler d1 execute guerillatype --remote --file=seeds/board-now-614.sql
UPDATE board_posts SET summary = 'Choose the words a test draws from, from everyday English to rare words and the terms of law, medicine, or sailing. Find a list searches them by name, theme, or a word they hold, and your favorites and the last lists you typed come first. British spelling is one switch in Settings.', status = 'live', changelog = 'release-603', updated_at = '2026-12-22T12:40:00.000Z'
  WHERE board = 'type' AND title = 'Word lists to type' AND status = 'live' AND created_at = '2026-12-22T12:08:00.000Z'
  AND summary = 'Choose the words a test draws from, from everyday English to rare words and the terms of law, medicine, or sailing. Find a list searches them by name, theme, or a word they hold, and British spelling is one switch in Settings.';
UPDATE board_posts SET summary = 'Type the chemical elements, the constellations, dog breeds, birds of prey, musical instruments, the gods of Greece and Rome, sports, and more. Most themes also come in other languages, from Spanish and Polish to Arabic.', status = 'live', changelog = 'release-602', updated_at = '2026-12-22T12:40:00.000Z'
  WHERE board = 'type' AND title = 'Themed word lists' AND status = 'live' AND created_at = '2026-12-22T12:07:00.000Z'
  AND summary = 'Type the chemical elements, the constellations, dog breeds, birds of prey, musical instruments, the gods of Greece and Rome, sports, and more. Many themes also come in Spanish, German, French, and Arabic.';
UPDATE board_posts SET summary = 'The themed lists come in Italian, Portuguese, Dutch, Polish, Russian, Turkish, and Indonesian too, wherever enough of the names are known. Each theme has one page, and the language you choose there is kept for the next theme you open.', status = 'live', changelog = 'release-614', updated_at = '2026-12-22T12:40:00.000Z'
  WHERE board = 'type' AND title = 'Themed word lists in more languages' AND status = 'planned' AND created_at = '2026-12-22T12:14:00.000Z'
  AND summary = 'The themed lists, such as the constellations and the birds of prey, come in English, Spanish, German, French, and Arabic. More languages will follow, each with the themes that hold enough words.';
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-22T12:40:00.000Z' FROM board_posts
  WHERE title = 'Themed word lists in more languages' AND status = 'live' AND updated_at = '2026-12-22T12:40:00.000Z' AND created_at = '2026-12-22T12:14:00.000Z'
  AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
