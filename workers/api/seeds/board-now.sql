-- The board brought up to date: 284 posts (scripts/board-now.mjs, from board-now.json; do not edit by hand).
-- The account service must be release 613 or newer first: an older one cannot list more than 100 posts.
-- Safe to apply twice. In workers/api:
--   npx wrangler d1 execute guerillatype --remote --file=seeds/board-now.sql
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Accuracy report', 'The Accuracy section shows your average accuracy, the share of clean runs, errors per 1,000 keys, whether speed costs you accuracy, and how many mistakes you fixed before the end.', 'live', '["stats"]', 'release-2', 0, '2026-11-12T12:00:00.000Z', '2026-11-12T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Accuracy report'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-12T12:00:00.000Z' FROM board_posts
  WHERE title = 'Accuracy report' AND created_at = '2026-11-12T12:00:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Optional accounts', 'With an account, your runs, bests, and settings follow you to every device, and the leaderboards, friends, and duels open to you. It is optional and locks nothing: every test, lesson, game, and text works without one.', 'live', '["profiles"]', 'release-4', 0, '2026-11-12T12:01:00.000Z', '2026-11-12T12:01:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Optional accounts'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-12T12:01:00.000Z' FROM board_posts
  WHERE title = 'Optional accounts' AND created_at = '2026-11-12T12:01:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Text size and layout', 'Set the size of the typing text, the width of a line, and the spacing of lines and letters, or justify it like a printed page.', 'live', '["typing-test","look-and-sound","accessibility"]', 'release-7', 0, '2026-11-12T12:02:00.000Z', '2026-11-12T12:02:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Text size and layout'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-12T12:02:00.000Z' FROM board_posts
  WHERE title = 'Text size and layout' AND created_at = '2026-11-12T12:02:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Typing fonts, and your own', 'Pick the face you type in from a long list, some made to be easy to read, or load a font file of your own that stays in your browser.', 'live', '["look-and-sound","accessibility"]', 'release-7', 0, '2026-11-12T12:03:00.000Z', '2026-11-12T12:03:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Typing fonts, and your own'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-12T12:03:00.000Z' FROM board_posts
  WHERE title = 'Typing fonts, and your own' AND created_at = '2026-11-12T12:03:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Reading and typing times', 'Lists of books, stories, poems, speeches, and more show how long each text takes to type, and a book''s details show its reading time too. The typing time follows your recent speed once you have a few runs.', 'live', '["library","stats"]', 'release-8', 0, '2026-11-12T12:04:00.000Z', '2026-11-12T12:04:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Reading and typing times'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-12T12:04:00.000Z' FROM board_posts
  WHERE title = 'Reading and typing times' AND created_at = '2026-11-12T12:04:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'type', 'Quote tests', 'Type one quote from a book, a speech, or a poem, at the length you choose. Today''s quote is the same for everyone that day, and Search quotes finds one by its words or author.', 'live', '["typing-test","library"]', 'release-9', 0, '2026-11-12T12:05:00.000Z', '2026-11-12T12:05:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Quote tests'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-12T12:05:00.000Z' FROM board_posts
  WHERE title = 'Quote tests' AND created_at = '2026-11-12T12:05:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'A page for each author', 'An author with two or more texts here has a page with their books, stories, poems, speeches, quotes, and more, with dates and a short note where known. The name on a book or poem page links to it.', 'live', '["library"]', 'release-10', 0, '2026-11-12T12:06:00.000Z', '2026-11-12T12:06:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('A page for each author'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-12T12:06:00.000Z' FROM board_posts
  WHERE title = 'A page for each author' AND created_at = '2026-11-12T12:06:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Background pictures', 'Put a painting, a print, a picture of space, a book cover, or a picture of your own behind every page. Dim or blur it until the words are easy to read.', 'live', '["look-and-sound"]', 'release-11', 0, '2026-11-12T12:07:00.000Z', '2026-11-12T12:07:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Background pictures'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-12T12:07:00.000Z' FROM board_posts
  WHERE title = 'Background pictures' AND created_at = '2026-11-12T12:07:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Privacy switches', 'Settings lets you stop this browser from counting your visits. With an account, each part of the site that shows you to others has its own switch too.', 'live', '["profiles","settings"]', 'release-11', 0, '2026-11-12T12:08:00.000Z', '2026-11-12T12:08:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Privacy switches'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-12T12:08:00.000Z' FROM board_posts
  WHERE title = 'Privacy switches' AND created_at = '2026-11-12T12:08:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'What a wrong key does', 'Choose whether the cursor stops at a mistake, erases it, or lets you type on. You can also limit Backspace and decide how a wrong key shows.', 'live', '["typing-test","settings"]', 'release-11', 0, '2026-11-12T12:09:00.000Z', '2026-11-12T12:09:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('What a wrong key does'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-12T12:09:00.000Z' FROM board_posts
  WHERE title = 'What a wrong key does' AND created_at = '2026-11-12T12:09:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Screen reader support for typing', 'A screen reader can follow the test: you hear each word as you reach it, with every mistake if you like, or only the start and the result. Your speed is never read out during a run.', 'live', '["typing-test","accessibility"]', 'release-12', 0, '2026-11-12T12:10:00.000Z', '2026-11-12T12:10:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Screen reader support for typing'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-12T12:10:00.000Z' FROM board_posts
  WHERE title = 'Screen reader support for typing' AND created_at = '2026-11-12T12:10:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Spoken words', 'Your browser can read the text aloud as you type, in a voice on your device: each word, each key and its finger, or each sentence. You choose the voice, the speed, and the volume.', 'live', '["settings","accessibility"]', 'release-12', 0, '2026-11-12T12:11:00.000Z', '2026-11-12T12:11:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Spoken words'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-12T12:11:00.000Z' FROM board_posts
  WHERE title = 'Spoken words' AND created_at = '2026-11-12T12:11:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Many keyboard layouts', 'Tell the site your layout, such as QWERTY, AZERTY, QWERTZ, Dvorak, Colemak, Workman, or BÉPO, and the heatmap, the on-screen keyboard, and the finger report follow your fingers.', 'live', '["languages","stats","settings"]', 'release-13', 0, '2026-11-12T12:12:00.000Z', '2026-11-12T12:12:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Many keyboard layouts'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-12T12:12:00.000Z' FROM board_posts
  WHERE title = 'Many keyboard layouts' AND created_at = '2026-11-12T12:12:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'type', 'Type in many languages', 'Word lists come in many languages, from French, German, and Spanish to Russian, Greek, Vietnamese, and Esperanto. Choose one in Options and your tests draw its words.', 'live', '["typing-test","languages"]', 'release-13', 0, '2026-11-12T12:13:00.000Z', '2026-11-12T12:13:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Type in many languages'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-12T12:13:00.000Z' FROM board_posts
  WHERE title = 'Type in many languages' AND created_at = '2026-11-12T12:13:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Similar books and recommendations', 'A book''s page lists similar books and says why each was picked. Once you have typed or read a book, the Library suggests others like it, worked out in your browser.', 'live', '["library"]', 'release-14', 0, '2026-11-13T12:00:00.000Z', '2026-11-13T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Similar books and recommendations'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-13T12:00:00.000Z' FROM board_posts
  WHERE title = 'Similar books and recommendations' AND created_at = '2026-11-13T12:00:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'type', 'Book passages as long quotes', 'A quote test can give you a long passage from a book, story, or speech, chosen to read well on its own. Pick the longest quote length; each passage names the work it comes from.', 'live', '["typing-test","library"]', 'release-15', 0, '2026-11-13T12:01:00.000Z', '2026-11-13T12:01:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Book passages as long quotes'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-13T12:01:00.000Z' FROM board_posts
  WHERE title = 'Book passages as long quotes' AND created_at = '2026-11-13T12:01:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Hear each word', 'Your device can say each word aloud as you reach it. With Listen only, a word shows only as you type it, so you work from what you hear.', 'live', '["typing-test","look-and-sound","accessibility"]', 'release-16', 0, '2026-11-13T12:02:00.000Z', '2026-11-13T12:02:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Hear each word'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-13T12:02:00.000Z' FROM board_posts
  WHERE title = 'Hear each word' AND created_at = '2026-11-13T12:02:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Modifiers that hide or move text', 'Fade words once typed, hide or blur the ones ahead, mirror the text, or set it swaying. Each is off until you turn it on, and moving ones stay still when you ask for less motion.', 'live', '["typing-test","accessibility"]', 'release-16', 0, '2026-11-13T12:03:00.000Z', '2026-11-13T12:03:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Modifiers that hide or move text'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-13T12:03:00.000Z' FROM board_posts
  WHERE title = 'Modifiers that hide or move text' AND created_at = '2026-11-13T12:03:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Teasing remarks', 'Turn these on for a short joke under your numbers after a run. It teases the run, never you.', 'live', '["typing-test","settings"]', 'release-16', 0, '2026-11-13T12:04:00.000Z', '2026-11-13T12:04:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Teasing remarks'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-13T12:04:00.000Z' FROM board_posts
  WHERE title = 'Teasing remarks' AND created_at = '2026-11-13T12:04:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Test modifiers for words', 'Change what a test is made of: random capitals, backward words, binary, poems, mixed languages, mirrored keys, no spaces, and more. A run with a modifier on sets no personal best.', 'live', '["typing-test","settings"]', 'release-16', 0, '2026-11-13T12:05:00.000Z', '2026-11-13T12:05:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Test modifiers for words'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-13T12:05:00.000Z' FROM board_posts
  WHERE title = 'Test modifiers for words' AND created_at = '2026-11-13T12:05:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Hand guide', 'Two hands under the text light the finger that types the next key. They show in the first lessons, and Settings can show them in every test or never.', 'live', '["typing-test","lessons","accessibility"]', 'release-17', 0, '2026-11-13T12:06:00.000Z', '2026-11-13T12:06:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Hand guide'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-13T12:06:00.000Z' FROM board_posts
  WHERE title = 'Hand guide' AND created_at = '2026-11-13T12:06:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Challenge ladders', 'A challenge asks for a speed and an accuracy in one run, and each ladder is one goal at rising speeds. There are ladders for speed, distance, accuracy, endurance, typing without Backspace, code, real texts, and more.', 'live', '["typing-test","lessons"]', 'release-18', 0, '2026-11-13T12:07:00.000Z', '2026-11-13T12:07:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Challenge ladders'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-13T12:07:00.000Z' FROM board_posts
  WHERE title = 'Challenge ladders' AND created_at = '2026-11-13T12:07:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Goals for month and year', 'The challenges page keeps one goal for the month and ladders for the year in words typed, hours typed, and days practiced. They count the practice you already do, so there is nothing to start.', 'live', '["lessons","stats"]', 'release-18', 0, '2026-11-13T12:08:00.000Z', '2026-11-13T12:08:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Goals for month and year'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-13T12:08:00.000Z' FROM board_posts
  WHERE title = 'Goals for month and year' AND created_at = '2026-11-13T12:08:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Site stats', 'See what everyone has typed here together: runs, characters, keystrokes, and time, for a day, a week, a month, a year, or all time. The page comes with accounts, though you need none to read it.', 'live', '["stats","compete"]', 'release-19', 0, '2026-11-13T12:09:00.000Z', '2026-11-13T12:09:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Site stats'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-13T12:09:00.000Z' FROM board_posts
  WHERE title = 'Site stats' AND created_at = '2026-11-13T12:09:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'This month beside last month', 'Stats sets this month against last month: speed, accuracy, time typed, words typed, and days practiced. Once both months have enough runs, a few plain sentences say how you are doing.', 'live', '["stats","settings"]', 'release-20', 0, '2026-11-13T12:10:00.000Z', '2026-11-13T12:10:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('This month beside last month'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-13T12:10:00.000Z' FROM board_posts
  WHERE title = 'This month beside last month' AND created_at = '2026-11-13T12:10:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Light and dark themes', 'Choose from a large grid of light and dark themes, star your favorites, and let the site follow your device or change the theme after each run.', 'live', '["settings","look-and-sound"]', 'release-21', 0, '2026-11-13T12:11:00.000Z', '2026-11-13T12:11:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Light and dark themes'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-13T12:11:00.000Z' FROM board_posts
  WHERE title = 'Light and dark themes' AND created_at = '2026-11-13T12:11:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Daily boards in many languages', 'With an account, the Daily gives everyone who picks your language the same 50 words for the day, with a board of its own. It starts fresh at midnight UTC.', 'live', '["languages","compete"]', 'release-22', 0, '2026-11-13T12:12:00.000Z', '2026-11-13T12:12:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Daily boards in many languages'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-13T12:12:00.000Z' FROM board_posts
  WHERE title = 'Daily boards in many languages' AND created_at = '2026-11-13T12:12:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Your public page', 'With an account, one address shows your level, streak, best runs, endurance, achievements, books, and more. Level, streak, and your achievement count always show, most other parts have a switch, and you can turn the whole page off.', 'live', '["profiles","sharing"]', 'release-23', 0, '2026-11-13T12:13:00.000Z', '2026-11-13T12:13:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Your public page'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-13T12:13:00.000Z' FROM board_posts
  WHERE title = 'Your public page' AND created_at = '2026-11-13T12:13:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Training from your own letters', 'Training starts you on six letters and unlocks the next when you are fast and accurate enough, with words made from the letters you have. A drawing of your keyboard shows how sure you are of each one.', 'live', '["lessons"]', 'release-24', 0, '2026-11-13T12:14:00.000Z', '2026-11-13T12:14:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Training from your own letters'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-13T12:14:00.000Z' FROM board_posts
  WHERE title = 'Training from your own letters' AND created_at = '2026-11-13T12:14:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Endurance runs', 'Type for 5 minutes to 24 hours, or until you stop, and see your speed and accuracy minute by minute. Take a break when you like: a run is saved as you go and can be resumed within seven days.', 'live', '["typing-test","stats"]', 'release-25', 0, '2026-11-13T12:15:00.000Z', '2026-11-13T12:15:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Endurance runs'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-13T12:15:00.000Z' FROM board_posts
  WHERE title = 'Endurance runs' AND created_at = '2026-11-13T12:15:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Dictation', 'A voice on your device reads a quote, a list of words, or one of your texts a part at a time, and you type what you hear. The text stays hidden until the end.', 'live', '["typing-test","your-texts","accessibility"]', 'release-26', 0, '2026-11-13T12:16:00.000Z', '2026-11-13T12:16:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Dictation'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-13T12:16:00.000Z' FROM board_posts
  WHERE title = 'Dictation' AND created_at = '2026-11-13T12:16:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'type', 'First lines and last lines', 'Browse the first and last sentences of the books here. Press a line to type the paragraph it belongs to, a good way to find your next book.', 'live', '["library"]', 'release-27', 0, '2026-11-13T12:17:00.000Z', '2026-11-13T12:17:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('First lines and last lines'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-13T12:17:00.000Z' FROM board_posts
  WHERE title = 'First lines and last lines' AND created_at = '2026-11-13T12:17:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Passkeys', 'Add a passkey to your account and sign in with your fingerprint, face, or screen lock, with no email to wait for. You can add more than one and remove any of them.', 'live', '["profiles"]', 'release-28', 0, '2026-11-13T12:18:00.000Z', '2026-11-13T12:18:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Passkeys'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-13T12:18:00.000Z' FROM board_posts
  WHERE title = 'Passkeys' AND created_at = '2026-11-13T12:18:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'type', 'Right-to-left typing', 'Arabic, Hebrew, Persian, and Urdu have their own word lists and keyboard layouts, and their tests run right to left. With punctuation on, Arabic, Persian, and Urdu use their own marks.', 'live', '["typing-test","languages"]', 'release-29', 0, '2026-11-14T12:00:00.000Z', '2026-11-14T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Right-to-left typing'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-14T12:00:00.000Z' FROM board_posts
  WHERE title = 'Right-to-left typing' AND created_at = '2026-11-14T12:00:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'type', 'Weekly challenge from a book', 'With an account, type the week''s passage from a book in the library. Everyone gets the same one, and its board starts again on Monday.', 'live', '["library","compete"]', 'release-31', 0, '2026-11-14T12:01:00.000Z', '2026-11-14T12:01:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Weekly challenge from a book'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-14T12:01:00.000Z' FROM board_posts
  WHERE title = 'Weekly challenge from a book' AND created_at = '2026-11-14T12:01:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Books and poems you finished', 'The Library report lists the books, stories, and poems you typed to the end, with the day you finished each, and counts your books, pages, and paragraphs. Reading alone never counts.', 'live', '["stats"]', 'release-30', 0, '2026-11-14T12:02:00.000Z', '2026-11-14T12:02:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Books and poems you finished'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-14T12:02:00.000Z' FROM board_posts
  WHERE title = 'Books and poems you finished' AND created_at = '2026-11-14T12:02:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Speed by kind of typing', 'See how many runs you have, how fast, and how accurate, grouped by mode, kind of text, language, or keyboard layout. It shows which kinds hold your average down.', 'live', '["stats"]', 'release-30', 0, '2026-11-14T12:03:00.000Z', '2026-11-14T12:03:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Speed by kind of typing'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-14T12:03:00.000Z' FROM board_posts
  WHERE title = 'Speed by kind of typing' AND created_at = '2026-11-14T12:03:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'The kinds of mistakes you make', 'Errors sorts your wrong keys into kinds, such as a key beside the right one or two letters swapped, and compares the first half of each run with the second. Open a kind to see the mistakes behind it.', 'live', '["stats"]', 'release-30', 0, '2026-11-14T12:04:00.000Z', '2026-11-14T12:04:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('The kinds of mistakes you make'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-14T12:04:00.000Z' FROM board_posts
  WHERE title = 'The kinds of mistakes you make' AND created_at = '2026-11-14T12:04:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'When you type best', 'Habits shows your average speed by hour, by day of the week, and through a sitting, so you can see when you type fastest and whether you need a warm-up.', 'live', '["stats"]', 'release-30', 0, '2026-11-14T12:05:00.000Z', '2026-11-14T12:05:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('When you type best'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-14T12:05:00.000Z' FROM board_posts
  WHERE title = 'When you type best' AND created_at = '2026-11-14T12:05:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Training in any keyboard layout', 'Training follows your keyboard layout and its script, from Dvorak to Arabic. After the letters it goes on to capitals, punctuation, numbers, and symbols, and you can switch off any of those stages.', 'live', '["lessons","languages"]', 'release-32', 0, '2026-11-14T12:06:00.000Z', '2026-11-14T12:06:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Training in any keyboard layout'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-14T12:06:00.000Z' FROM board_posts
  WHERE title = 'Training in any keyboard layout' AND created_at = '2026-11-14T12:06:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'type', 'Shelves by theme, length, and period', 'Shelves gather texts from across the Library, such as mysteries, the sea, texts under 15 minutes, and the ancient world. Each shelf has search, sorting, and a random pick.', 'live', '["library"]', 'release-34', 0, '2026-11-14T12:07:00.000Z', '2026-11-14T12:07:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Shelves by theme, length, and period'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-14T12:07:00.000Z' FROM board_posts
  WHERE title = 'Shelves by theme, length, and period' AND created_at = '2026-11-14T12:07:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Endurance report', 'See the best average speed you have held for 1, 5, 10, 20, 30, and 60 minutes, and your long runs. After a long run, the results card shows how much your speed fell or rose.', 'live', '["typing-test","stats"]', 'release-33', 0, '2026-11-14T12:08:00.000Z', '2026-11-14T12:08:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Endurance report'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-14T12:08:00.000Z' FROM board_posts
  WHERE title = 'Endurance report' AND created_at = '2026-11-14T12:08:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Inbox', 'Your account has an inbox for duels, races, friend requests, invitations, replies, and a weekly report on your typing. You can turn off many kinds, such as duels and reactions, and old notices are deleted by themselves.', 'live', '["friends","settings"]', 'release-35', 0, '2026-11-15T12:00:00.000Z', '2026-11-15T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Inbox'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-15T12:00:00.000Z' FROM board_posts
  WHERE title = 'Inbox' AND created_at = '2026-11-15T12:00:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Send a friend a phrase', 'With an account, send a friend one of the site''s short phrases, or answer a race or duel notice with one. The words come from a fixed list, so nothing anyone typed is ever sent.', 'live', '["friends"]', 'release-35', 0, '2026-11-15T12:01:00.000Z', '2026-11-15T12:01:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Send a friend a phrase'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-15T12:01:00.000Z' FROM board_posts
  WHERE title = 'Send a friend a phrase' AND created_at = '2026-11-15T12:01:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Drills for every part', 'Drill one key, a row, a hand, a finger, numbers, symbols, or code. Drills of single keys, rows, hands, and fingers follow your layout. A drill is done at 95% accuracy, with no speed asked.', 'live', '["lessons"]', 'fix-rtl-drills', 0, '2026-11-15T12:02:00.000Z', '2026-11-15T12:02:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Drills for every part'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-15T12:02:00.000Z' FROM board_posts
  WHERE title = 'Drills for every part' AND created_at = '2026-11-15T12:02:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Break reminder with stretches', 'After a stretch of typing, the results card suggests a break and can show short stretches in words and drawings. It never stops a run, and you can change how often it comes or turn it off.', 'live', '["typing-test","settings","accessibility"]', 'release-40', 0, '2026-11-15T12:03:00.000Z', '2026-11-15T12:03:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Break reminder with stretches'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-15T12:03:00.000Z' FROM board_posts
  WHERE title = 'Break reminder with stretches' AND created_at = '2026-11-15T12:03:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Stamina training', 'A plan of seven steps builds you from five minutes of typing to an hour. There is also an interval run of fast and easy blocks, and a tempo run held at your average.', 'live', '["typing-test","lessons"]', 'release-40', 0, '2026-11-15T12:04:00.000Z', '2026-11-15T12:04:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Stamina training'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-15T12:04:00.000Z' FROM board_posts
  WHERE title = 'Stamina training' AND created_at = '2026-11-15T12:04:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'type', 'Boards for single quotes', 'With an account, many quotes typed with plain keys have a leaderboard of their own, kept for all time. Type one of them anywhere on the site, and a run that qualifies goes on its board by itself.', 'live', '["library","compete"]', 'release-37', 0, '2026-11-15T12:05:00.000Z', '2026-11-15T12:05:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Boards for single quotes'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-15T12:05:00.000Z' FROM board_posts
  WHERE title = 'Boards for single quotes' AND created_at = '2026-11-15T12:05:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Watch or race a leaderboard run', 'Every ranked run on a board keeps its replay, so you can watch how it was typed or race it as a faint second cursor on the same text. The boards come with accounts, and a race like this is practice that posts nothing.', 'live', '["typing-test","compete"]', 'release-37', 0, '2026-11-15T12:06:00.000Z', '2026-11-15T12:06:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Watch or race a leaderboard run'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-15T12:06:00.000Z' FROM board_posts
  WHERE title = 'Watch or race a leaderboard run' AND created_at = '2026-11-15T12:06:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Books typed together', 'With an account, type a book from the library alongside a friend, each at your own pace, and see which chapter the other has reached.', 'live', '["library","friends"]', 'release-39', 0, '2026-11-15T12:07:00.000Z', '2026-11-15T12:07:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Books typed together'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-15T12:07:00.000Z' FROM board_posts
  WHERE title = 'Books typed together' AND created_at = '2026-11-15T12:07:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Study partner', 'With an account, ask a friend to be your study partner. When they ask you back, each of you sees at the top of You whether the other typed today, and nothing else.', 'live', '["friends"]', 'release-39', 0, '2026-11-15T12:08:00.000Z', '2026-11-15T12:08:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Study partner'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-15T12:08:00.000Z' FROM board_posts
  WHERE title = 'Study partner' AND created_at = '2026-11-15T12:08:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'What your friends did', 'With an account, see the personal bests, finished books, and achievements your friends reached lately. You choose which of your own they see, or share none.', 'live', '["friends"]', 'release-39', 0, '2026-11-15T12:09:00.000Z', '2026-11-15T12:09:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('What your friends did'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-15T12:09:00.000Z' FROM board_posts
  WHERE title = 'What your friends did' AND created_at = '2026-11-15T12:09:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'type', 'Plays and scenes to type', 'Type a scene from a longer play or a short play whole: comedies, tragedies, and Noh plays. The speaker''s name comes before each speech, and stage directions sit in square brackets.', 'live', '["library"]', 'release-41', 0, '2026-11-15T12:10:00.000Z', '2026-11-15T12:10:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Plays and scenes to type'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-15T12:10:00.000Z' FROM board_posts
  WHERE title = 'Plays and scenes to type' AND created_at = '2026-11-15T12:10:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Short links for your runs', 'A run of a public text, such as a word list or a quote, can get a short link that is easy to paste anywhere. You can delete it from the share sheet or your stats before it expires.', 'live', '["sharing"]', 'release-41c', 0, '2026-11-15T12:11:00.000Z', '2026-11-15T12:11:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Short links for your runs'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-15T12:11:00.000Z' FROM board_posts
  WHERE title = 'Short links for your runs' AND created_at = '2026-11-15T12:11:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Sync between devices', 'Sign in to your account on two devices and your profiles stay the same on both, with your texts and word lists. Typing is saved in the browser first, so nothing waits on the network, and you can keep any profile on one device only.', 'live', '["your-texts","profiles"]', 'release-41c', 0, '2026-11-15T12:12:00.000Z', '2026-11-15T12:12:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Sync between devices'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-15T12:12:00.000Z' FROM board_posts
  WHERE title = 'Sync between devices' AND created_at = '2026-11-15T12:12:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'What''s new', 'What''s new lists every change you would notice, newest first. Search it, filter it by part of the site, or follow it by RSS.', 'live', '["help"]', 'release-42', 0, '2026-11-15T12:13:00.000Z', '2026-11-15T12:13:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('What''s new'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-15T12:13:00.000Z' FROM board_posts
  WHERE title = 'What''s new' AND created_at = '2026-11-15T12:13:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Your own collections', 'Gather quotes, poems, idioms, and parables into a list and type them in the order you set. Share gives a link that others can save as their own copy, under a name the site makes.', 'live', '["library","sharing"]', 'release-44', 0, '2026-11-15T12:14:00.000Z', '2026-11-15T12:14:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Your own collections'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-15T12:14:00.000Z' FROM board_posts
  WHERE title = 'Your own collections' AND created_at = '2026-11-15T12:14:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Contact form with replies', 'Report a problem, suggest something to type, or ask a question from one form, with no sign-up. The reply appears on the site beside your message, and similar posts show while you write.', 'live', '["help"]', 'release-46', 0, '2026-11-16T12:00:00.000Z', '2026-11-16T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Contact form with replies'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-16T12:00:00.000Z' FROM board_posts
  WHERE title = 'Contact form with replies' AND created_at = '2026-11-16T12:00:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Reviews and thanks', 'Leave a review or say thank you from the contact page. Yours appears on the reviews page or the thanks wall only if you allow it.', 'live', '["help"]', 'release-46', 0, '2026-11-16T12:01:00.000Z', '2026-11-16T12:01:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Reviews and thanks'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-16T12:01:00.000Z' FROM board_posts
  WHERE title = 'Reviews and thanks' AND created_at = '2026-11-16T12:01:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Pace cursor', 'A faint second cursor moves at your average, your personal best, your last run, or a speed you choose, so you have something to race. It can also move at the speed of the typical typist on the same text, and none of it needs an account.', 'live', '["typing-test","settings"]', 'release-51', 0, '2026-11-16T12:02:00.000Z', '2026-11-16T12:02:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Pace cursor'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-16T12:02:00.000Z' FROM board_posts
  WHERE title = 'Pace cursor' AND created_at = '2026-11-16T12:02:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Words everyone misses', 'A drill of the words typists here mistyped most last week, in your word list''s language, with a new set every Monday. You need no account to type it.', 'live', '["typing-test","lessons"]', 'release-53', 0, '2026-11-16T12:03:00.000Z', '2026-11-16T12:03:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Words everyone misses'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-16T12:03:00.000Z' FROM board_posts
  WHERE title = 'Words everyone misses' AND created_at = '2026-11-16T12:03:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Share your Daily as a picture', 'With an account, a finished Daily run has a Share button that makes a picture of it: your speed, your accuracy, the day, and a block for each word. It holds no name and none of the words.', 'live', '["compete","sharing"]', 'release-56', 0, '2026-11-16T12:04:00.000Z', '2026-11-16T12:04:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Share your Daily as a picture'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-16T12:04:00.000Z' FROM board_posts
  WHERE title = 'Share your Daily as a picture' AND created_at = '2026-11-16T12:04:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Suggest to a friend', 'Send a friend one of the site''s books, quotes, poems, shelves, themes, or tests from your account. It arrives in their inbox with a way to open it, and they can turn suggestions off.', 'live', '["library","friends"]', 'release-57', 0, '2026-11-16T12:05:00.000Z', '2026-11-16T12:05:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Suggest to a friend'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-16T12:05:00.000Z' FROM board_posts
  WHERE title = 'Suggest to a friend' AND created_at = '2026-11-16T12:05:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Feedback board', 'Feedback lists published ideas, problems, and requests for things to type, each with a status and a response. Search it or filter it to see whether yours is already there.', 'live', '["help"]', 'release-47', 0, '2026-11-16T12:06:00.000Z', '2026-11-16T12:06:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Feedback board'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-16T12:06:00.000Z' FROM board_posts
  WHERE title = 'Feedback board' AND created_at = '2026-11-16T12:06:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Vote on what gets built', 'With an account at least a day old, vote for the posts you want most and follow them, and your inbox says when one changes. Now and then the board also asks a question with fixed answers.', 'live', '["help"]', 'release-48', 0, '2026-11-16T12:07:00.000Z', '2026-11-16T12:07:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Vote on what gets built'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-16T12:07:00.000Z' FROM board_posts
  WHERE title = 'Vote on what gets built' AND created_at = '2026-11-16T12:07:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'A public roadmap', 'The roadmap shows what is planned, what is being built, and what went live lately. Each row opens its post on Feedback.', 'live', '["help"]', 'release-49', 0, '2026-11-16T12:08:00.000Z', '2026-11-16T12:08:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('A public roadmap'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-16T12:08:00.000Z' FROM board_posts
  WHERE title = 'A public roadmap' AND created_at = '2026-11-16T12:08:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Most improved', 'With an account, this board ranks the week''s gains over each person''s own past speed, so a beginner can win. It says how many runs you still need before you appear.', 'live', '["stats","compete"]', 'release-54', 0, '2026-11-16T12:09:00.000Z', '2026-11-16T12:09:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Most improved'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-16T12:09:00.000Z' FROM board_posts
  WHERE title = 'Most improved' AND created_at = '2026-11-16T12:09:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Ghosts on the daily text', 'On the daily text, up to four faint cursors race you, each an earlier run from today near your speed, with no name. They come from the boards kept with accounts, though you need none to race them.', 'live', '["typing-test","compete"]', 'release-59', 0, '2026-11-16T12:10:00.000Z', '2026-11-16T12:10:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Ghosts on the daily text'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-16T12:10:00.000Z' FROM board_posts
  WHERE title = 'Ghosts on the daily text' AND created_at = '2026-11-16T12:10:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'People like you', 'Stats shows how typists who started near your speed went on over their first five weeks, with your own line beside theirs. It names no one, and you need no account to read it.', 'live', '["stats","compete"]', 'release-61', 0, '2026-11-16T12:11:00.000Z', '2026-11-16T12:11:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('People like you'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-16T12:11:00.000Z' FROM board_posts
  WHERE title = 'People like you' AND created_at = '2026-11-16T12:11:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Achievements you earn with a friend', 'Some achievements take two. Finish duels with a friend or type a book together on your accounts, and you both earn them at the same moment.', 'live', '["stats","friends"]', 'release-62', 0, '2026-11-16T12:12:00.000Z', '2026-11-16T12:12:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Achievements you earn with a friend'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-16T12:12:00.000Z' FROM board_posts
  WHERE title = 'Achievements you earn with a friend' AND created_at = '2026-11-16T12:12:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Weekly hour', 'Every Sunday from 16:00 to 17:00 UTC, everyone types the same 60 seconds of text, and the results show when the hour closes. Anyone can type it, and with an account your run is ranked.', 'live', '["compete"]', 'release-63', 0, '2026-11-16T12:13:00.000Z', '2026-11-16T12:13:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Weekly hour'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-16T12:13:00.000Z' FROM board_posts
  WHERE title = 'Weekly hour' AND created_at = '2026-11-16T12:13:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'type', 'The site''s book', 'Each season everyone types one book from the library together, a chapter at a time, and its page shows how far the site has come. It comes with accounts, and only totals are counted, never names.', 'live', '["library","compete"]', 'release-64', 0, '2026-11-16T12:14:00.000Z', '2026-11-16T12:14:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('The site''s book'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-16T12:14:00.000Z' FROM board_posts
  WHERE title = 'The site''s book' AND created_at = '2026-11-16T12:14:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Teams by bandana color', 'With an account, join Red, Gold, Green, or Blue, and the characters you type correctly in checked runs count toward its weekly score. Nobody sees who is on a team.', 'live', '["compete"]', 'release-65', 0, '2026-11-16T12:15:00.000Z', '2026-11-16T12:15:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Teams by bandana color'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-16T12:15:00.000Z' FROM board_posts
  WHERE title = 'Teams by bandana color' AND created_at = '2026-11-16T12:15:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Camp league', 'With an account, camps of five or more are placed each week by the characters their members typed correctly in ranked runs, shared over all members. The person who made a camp can keep it out.', 'live', '["compete","friends"]', 'release-67', 0, '2026-11-16T12:16:00.000Z', '2026-11-16T12:16:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Camp league'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-16T12:16:00.000Z' FROM board_posts
  WHERE title = 'Camp league' AND created_at = '2026-11-16T12:16:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Camp races, brackets, and relays', 'With an account, a camp can race on the same words, each member typing once within a day, play an elimination bracket of duels, or run a relay where each member types one part.', 'live', '["compete","friends"]', 'release-68', 0, '2026-11-16T12:17:00.000Z', '2026-11-16T12:17:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Camp races, brackets, and relays'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-16T12:17:00.000Z' FROM board_posts
  WHERE title = 'Camp races, brackets, and relays' AND created_at = '2026-11-16T12:17:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'A boss your camp fights together', 'With an account, a camp can take on a boss from Boss Battle for a week. Correct characters in a ranked run, duel, or camp race do damage, up to 500 a run, and a boss left standing costs nothing.', 'live', '["games","compete","friends"]', 'release-69', 0, '2026-11-16T12:18:00.000Z', '2026-11-16T12:18:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('A boss your camp fights together'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-16T12:18:00.000Z' FROM board_posts
  WHERE title = 'A boss your camp fights together' AND created_at = '2026-11-16T12:18:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Family groups', 'An adult with an account can make a family, set work, and see each member''s time typed, speed, and accuracy. A child joins with a code and no account, and nothing anyone types is shown.', 'live', '["lessons","friends"]', 'release-70', 0, '2026-11-16T12:19:00.000Z', '2026-11-16T12:19:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Family groups'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-16T12:19:00.000Z' FROM board_posts
  WHERE title = 'Family groups' AND created_at = '2026-11-16T12:19:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Share my progress', 'With an account or without one, make a private link for a teacher, a parent, or a friend that shows your weakest keys, recent speed and accuracy, and the days you practiced. It expires on its own, and you can withdraw it sooner.', 'live', '["stats","sharing"]', 'release-73', 0, '2026-11-16T12:20:00.000Z', '2026-11-16T12:20:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Share my progress'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-16T12:20:00.000Z' FROM board_posts
  WHERE title = 'Share my progress' AND created_at = '2026-11-16T12:20:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Popular passages in books', 'A book''s details may show the passages that most devices highlighted or typed to the end, never who. Each one opens a test of that passage. It needs no account, and Count passages in Settings turns your part off.', 'live', '["library"]', 'release-74', 0, '2026-11-16T12:21:00.000Z', '2026-11-16T12:21:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Popular passages in books'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-16T12:21:00.000Z' FROM board_posts
  WHERE title = 'Popular passages in books' AND created_at = '2026-11-16T12:21:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Classes for teachers', 'A teacher with an account can make a class, set work, and see each pupil''s lessons passed, speed, accuracy, time typed, and weakest keys. Pupils join with a code and need no account.', 'live', '["lessons","friends"]', 'release-75', 0, '2026-11-16T12:22:00.000Z', '2026-11-16T12:22:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Classes for teachers'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-16T12:22:00.000Z' FROM board_posts
  WHERE title = 'Classes for teachers' AND created_at = '2026-11-16T12:22:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Notifications on your devices', 'With an account, your phone or computer can tell you about duels, replies, requests, and other news in your inbox, even with the site closed, once your browser allows it. You choose what notifies you and set quiet hours.', 'live', '["friends","settings"]', 'release-78', 0, '2026-11-16T12:23:00.000Z', '2026-11-16T12:23:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Notifications on your devices'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-16T12:23:00.000Z' FROM board_posts
  WHERE title = 'Notifications on your devices' AND created_at = '2026-11-16T12:23:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Leaderboards for your ranked runs', 'With an account, your ranked runs go on boards, most kept for the week, the month, the season, and all time, with a board for each keyboard layout. The server measures every entry, and you can look at everyone or only your friends.', 'live', '["languages","compete"]', 'release-81', 0, '2026-11-16T12:24:00.000Z', '2026-11-16T12:24:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Leaderboards for your ranked runs'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-16T12:24:00.000Z' FROM board_posts
  WHERE title = 'Leaderboards for your ranked runs' AND created_at = '2026-11-16T12:24:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'type', 'Dialogue mode', 'Type a passage of spoken lines from a novel or short story, with each speaker''s turn on its own line. After the run you can open the book at that passage.', 'live', '["typing-test","library"]', 'release-82', 0, '2026-11-16T12:25:00.000Z', '2026-11-16T12:25:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Dialogue mode'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-16T12:25:00.000Z' FROM board_posts
  WHERE title = 'Dialogue mode' AND created_at = '2026-11-16T12:25:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Auto-advance to the next run', 'Skip the results card and go straight into the next run, with separate switches for tests, quotes, books, lessons, and more. Ending a run with Esc still shows the card.', 'live', '["typing-test","settings"]', 'release-80', 0, '2026-11-17T12:00:00.000Z', '2026-11-17T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Auto-advance to the next run'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-17T12:00:00.000Z' FROM board_posts
  WHERE title = 'Auto-advance to the next run' AND created_at = '2026-11-17T12:00:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Friends', 'With an account, add someone from their public page, a leaderboard row, a run, or a duel result, and they can accept or decline. Your friends list shows what each has done lately and has a button to duel them.', 'live', '["friends","profiles"]', 'release-83', 0, '2026-11-17T12:01:00.000Z', '2026-11-17T12:01:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Friends'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-17T12:01:00.000Z' FROM board_posts
  WHERE title = 'Friends' AND created_at = '2026-11-17T12:01:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Time typed and skill boards', 'With an account, two boards rank something other than one run: how long you typed in runs the server checked, and your measured speed worked out from your ranked runs.', 'live', '["stats","compete"]', 'release-88', 0, '2026-11-17T12:02:00.000Z', '2026-11-17T12:02:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Time typed and skill boards'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-17T12:02:00.000Z' FROM board_posts
  WHERE title = 'Time typed and skill boards' AND created_at = '2026-11-17T12:02:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'type', 'Dictionary mode', 'Type one definition from Webster''s dictionary of 1913, or today''s word. A word you type under 95% accuracy comes back on later days until you have learned it.', 'live', '["typing-test","library"]', 'release-90', 0, '2026-11-17T12:03:00.000Z', '2026-11-17T12:03:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Dictionary mode'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-17T12:03:00.000Z' FROM board_posts
  WHERE title = 'Dictionary mode' AND created_at = '2026-11-17T12:03:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Send a run as a link', 'Share a finished run and whoever opens the link sees your numbers, can watch the run typed again when the link holds a replay, and can try the test. The words of your own texts stay in a part of the link the server never sees.', 'live', '["typing-test","sharing"]', 'release-101', 0, '2026-11-21T12:00:00.000Z', '2026-11-21T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Send a run as a link'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-21T12:00:00.000Z' FROM board_posts
  WHERE title = 'Send a run as a link' AND created_at = '2026-11-21T12:00:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'type', 'Poems, line by line', 'Type a poem as it is set, with its lines and stanzas, among them all of Shakespeare''s sonnets. Search by title or poet, and favorite a poem with a rating of one to five stars.', 'live', '["library"]', 'release-107', 0, '2026-11-21T12:01:00.000Z', '2026-11-21T12:01:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Poems, line by line'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-21T12:01:00.000Z' FROM board_posts
  WHERE title = 'Poems, line by line' AND created_at = '2026-11-21T12:01:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'type', 'Short stories and fairy tales', 'Short stories, each whole, from Poe and Chekhov to the tales of the Brothers Grimm and Hans Christian Andersen. A story is typed a page at a time, and your place is kept paragraph by paragraph.', 'live', '["library"]', 'release-107', 0, '2026-11-21T12:02:00.000Z', '2026-11-21T12:02:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Short stories and fairy tales'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-21T12:02:00.000Z' FROM board_posts
  WHERE title = 'Short stories and fairy tales' AND created_at = '2026-11-21T12:02:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Star Shooter', 'Words drift in from every side as asteroids, and typing one shoots it down before it hits your ship. Play Classic, a 60-second Sprint, or Survival, with a shield and a slow as power-ups.', 'live', '["games"]', 'release-110', 0, '2026-11-21T12:03:00.000Z', '2026-11-21T12:03:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Star Shooter'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-21T12:03:00.000Z' FROM board_posts
  WHERE title = 'Star Shooter' AND created_at = '2026-11-21T12:03:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Background sounds and music', 'Play noise, rain, a fan, waves, recordings of real places, or quiet music under your typing and reading. It starts only when you choose, and carries on from page to page.', 'live', '["look-and-sound"]', 'release-111', 0, '2026-11-21T12:04:00.000Z', '2026-11-21T12:04:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Background sounds and music'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-21T12:04:00.000Z' FROM board_posts
  WHERE title = 'Background sounds and music' AND created_at = '2026-11-21T12:04:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Handicap and best of three duels', 'With an account, a handicap duel scores each friend against their own average, so a slower typist can win. A best of three runs up to three duels, and the first to win two takes it.', 'live', '["compete","friends"]', 'release-112', 0, '2026-11-21T12:05:00.000Z', '2026-11-21T12:05:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Handicap and best of three duels'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-21T12:05:00.000Z' FROM board_posts
  WHERE title = 'Handicap and best of three duels' AND created_at = '2026-11-21T12:05:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Numbers and dates in words', 'See numbers, years, and dates in figures, and type each in words as American English says them.', 'live', '["typing-test"]', 'release-116', 0, '2026-11-21T12:06:00.000Z', '2026-11-21T12:06:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Numbers and dates in words'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-21T12:06:00.000Z' FROM board_posts
  WHERE title = 'Numbers and dates in words' AND created_at = '2026-11-21T12:06:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Morse code', 'Read words or letters in Morse code, hear them as tones, or both, and type what they say. You choose the speed of the sound.', 'live', '["typing-test","accessibility"]', 'release-117', 0, '2026-11-21T12:07:00.000Z', '2026-11-21T12:07:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Morse code'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-21T12:07:00.000Z' FROM board_posts
  WHERE title = 'Morse code' AND created_at = '2026-11-21T12:07:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'type', 'Fill in the blank', 'A sentence from the quotes appears with one word missing. Type the whole sentence and supply the word, or ask to see it.', 'live', '["typing-test","library"]', 'release-118', 0, '2026-11-21T12:08:00.000Z', '2026-11-21T12:08:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Fill in the blank'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-21T12:08:00.000Z' FROM board_posts
  WHERE title = 'Fill in the blank' AND created_at = '2026-11-21T12:08:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Punctuation Storm', 'Fragments full of quotes, brackets, and symbols fall in lanes, and you type each one exactly before it lands. Play them mixed, as prose, or as code.', 'live', '["games"]', 'release-119', 0, '2026-11-21T12:09:00.000Z', '2026-11-21T12:09:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Punctuation Storm'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-21T12:09:00.000Z' FROM board_posts
  WHERE title = 'Punctuation Storm' AND created_at = '2026-11-21T12:09:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Fireworks on a new best', 'A new personal best in a test or a game sets off a few seconds of fireworks. Turn them off in Settings; they never come when your device asks for less motion.', 'live', '["typing-test","games"]', 'fix-best-fireworks', 0, '2026-11-22T12:00:00.000Z', '2026-11-22T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Fireworks on a new best'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-22T12:00:00.000Z' FROM board_posts
  WHERE title = 'Fireworks on a new best' AND created_at = '2026-11-22T12:00:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'A tour of the site', 'Take a short walk through the site, one card at a time, each about a part of the page in front of you. Leave at any step and pick up where you stopped.', 'live', '["help"]', 'release-120', 0, '2026-11-22T12:01:00.000Z', '2026-11-22T12:01:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('A tour of the site'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-22T12:01:00.000Z' FROM board_posts
  WHERE title = 'A tour of the site' AND created_at = '2026-11-22T12:01:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Catch the Word', 'Words fall from the top, and you type each one before it lands. Play Classic with three lives, a Sprint of 60 seconds, or Defuse, one word at a time against a shrinking bar.', 'live', '["games"]', 'release-121', 0, '2026-11-22T12:02:00.000Z', '2026-11-22T12:02:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Catch the Word'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-22T12:02:00.000Z' FROM board_posts
  WHERE title = 'Catch the Word' AND created_at = '2026-11-22T12:02:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Typing Golf', 'Play nine holes, each a proverb or a quote, where every key is a stroke and every Backspace is too. There is no clock, so type cleanly and make par.', 'live', '["games"]', 'release-123', 0, '2026-11-22T12:03:00.000Z', '2026-11-22T12:03:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Typing Golf'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-22T12:03:00.000Z' FROM board_posts
  WHERE title = 'Typing Golf' AND created_at = '2026-11-22T12:03:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Skyline Guard', 'Words fall toward six cities, and typing one fires a missile that bursts it in the sky. Hold out in Classic until the last city falls, or play a two-minute Sprint.', 'live', '["games"]', 'release-127', 0, '2026-11-22T12:04:00.000Z', '2026-11-22T12:04:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Skyline Guard'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-22T12:04:00.000Z' FROM board_posts
  WHERE title = 'Skyline Guard' AND created_at = '2026-11-22T12:04:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Find a setting', 'Type a word into Find a setting to jump to any setting by its name, its choices, or what it does. Each group of Settings has a short page of its own, and every setting has an address you can keep or send.', 'live', '["settings","help"]', 'release-128', 0, '2026-11-22T12:05:00.000Z', '2026-11-22T12:05:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Find a setting'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-22T12:05:00.000Z' FROM board_posts
  WHERE title = 'Find a setting' AND created_at = '2026-11-22T12:05:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'See and reset changed settings', 'Show only changed narrows Settings to what you have set differently, and each of those has a Reset button that puts it back.', 'live', '["settings"]', 'release-130', 0, '2026-11-22T12:06:00.000Z', '2026-11-22T12:06:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('See and reset changed settings'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-22T12:06:00.000Z' FROM board_posts
  WHERE title = 'See and reset changed settings' AND created_at = '2026-11-22T12:06:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Boss Battle', 'Five bosses come in a row, each tougher than the last. Type each word before the boss''s bar fills and it strikes, on Normal or Hard.', 'live', '["games"]', 'release-131', 0, '2026-11-22T12:07:00.000Z', '2026-11-22T12:07:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Boss Battle'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-22T12:07:00.000Z' FROM board_posts
  WHERE title = 'Boss Battle' AND created_at = '2026-11-22T12:07:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Typing Race', 'Race a ghost that types at a speed you choose, over the same 30 words. After your first win, you can race the speed of your fastest one.', 'live', '["games"]', 'release-131', 0, '2026-11-22T12:08:00.000Z', '2026-11-22T12:08:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Typing Race'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-22T12:08:00.000Z' FROM board_posts
  WHERE title = 'Typing Race' AND created_at = '2026-11-22T12:08:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'type', 'A page for each book', 'A book''s page shows how much you have typed and where you stopped. Continue goes on from that exact character, and you can also open a chapter, type one page, or type a single paragraph.', 'live', '["typing-test","library"]', 'release-136', 0, '2026-11-22T12:09:00.000Z', '2026-11-22T12:09:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('A page for each book'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-22T12:09:00.000Z' FROM board_posts
  WHERE title = 'A page for each book' AND created_at = '2026-11-22T12:09:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Practice my mistakes', 'After a run, one button gives you a short drill of the words you got wrong. After a clean run, it offers your slowest words instead.', 'live', '["typing-test","lessons"]', 'release-140', 0, '2026-11-23T12:00:00.000Z', '2026-11-23T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Practice my mistakes'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-23T12:00:00.000Z' FROM board_posts
  WHERE title = 'Practice my mistakes' AND created_at = '2026-11-23T12:00:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'A codename made for you', 'With an account, the site gives you a codename of two words and three digits, so you never have to type a name or show your own. You can ask for a new one whenever you like.', 'live', '["profiles"]', 'release-141', 0, '2026-11-23T12:01:00.000Z', '2026-11-23T12:01:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('A codename made for you'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-23T12:01:00.000Z' FROM board_posts
  WHERE title = 'A codename made for you' AND created_at = '2026-11-23T12:01:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Your picture', 'Choose a gorilla, orangutan, or chimpanzee with a face and a bandana, or use a background picture or a book cover instead. It stands for you in the corner of every page and on the runs you share.', 'live', '["profiles","look-and-sound"]', 'release-142', 0, '2026-11-23T12:02:00.000Z', '2026-11-23T12:02:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Your picture'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-23T12:02:00.000Z' FROM board_posts
  WHERE title = 'Your picture' AND created_at = '2026-11-23T12:02:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Daily goal and streaks', 'Set a daily goal in minutes, words, or runs, and a quiet line shows how far today has come. Your streak counts the days in a row with a saved run, and Stats shows the longest you have had.', 'live', '["stats","settings"]', 'release-143', 0, '2026-11-23T12:03:00.000Z', '2026-11-23T12:03:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Daily goal and streaks'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-23T12:03:00.000Z' FROM board_posts
  WHERE title = 'Daily goal and streaks' AND created_at = '2026-11-23T12:03:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Print your stats', 'Print stats puts the summary and every report on paper, or saves them as a PDF with a cover page, to keep or to show a teacher or a parent.', 'live', '["stats","sharing"]', 'release-143', 0, '2026-11-23T12:04:00.000Z', '2026-11-23T12:04:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Print your stats'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-23T12:04:00.000Z' FROM board_posts
  WHERE title = 'Print your stats' AND created_at = '2026-11-23T12:04:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Your stats at a glance', 'Stats opens on your average speed, accuracy, time typed, and streak, with a chart of your speed under them. Choose 7 days, 30 days, 12 months, or all time, and open a report below for more.', 'live', '["stats"]', 'release-143', 0, '2026-11-23T12:05:00.000Z', '2026-11-23T12:05:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Your stats at a glance'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-23T12:05:00.000Z' FROM board_posts
  WHERE title = 'Your stats at a glance' AND created_at = '2026-11-23T12:05:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Missions and campaigns', 'Short sets of tasks wait for you each day, week, month, and year, the same for everyone, with coins for finishing. Swap one you do not care for, and finish all seven days of a week for its campaign.', 'live', '["stats","profiles"]', 'release-144', 0, '2026-11-23T12:06:00.000Z', '2026-11-23T12:06:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Missions and campaigns'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-23T12:06:00.000Z' FROM board_posts
  WHERE title = 'Missions and campaigns' AND created_at = '2026-11-23T12:06:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Monday field report', 'With an account, a briefing arrives in your inbox each Monday if you typed the week before: your time, best run, rank, missions, and one key to work on. You can turn it off.', 'live', '["stats","profiles"]', 'release-144', 0, '2026-11-23T12:07:00.000Z', '2026-11-23T12:07:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Monday field report'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-23T12:07:00.000Z' FROM board_posts
  WHERE title = 'Monday field report' AND created_at = '2026-11-23T12:07:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'type', 'Public-domain books to type', 'The Library opens on shelves of covers, with every book listed below. Search by title or author, filter by genre, era, length, or how far you have typed, and pick up a book you have begun under Continue reading.', 'live', '["library"]', 'release-146', 0, '2026-11-23T12:08:00.000Z', '2026-11-23T12:08:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Public-domain books to type'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-23T12:08:00.000Z' FROM board_posts
  WHERE title = 'Public-domain books to type' AND created_at = '2026-11-23T12:08:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'A rival for your week', 'With an account, the site pairs you with someone as near your speed as it can, or a stand-in when nobody is free, and you see how their week is going. Pairing starts on, and you can end it or turn it off at any time.', 'live', '["compete","friends"]', 'release-148', 0, '2026-11-23T12:09:00.000Z', '2026-11-23T12:09:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('A rival for your week'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-23T12:09:00.000Z' FROM board_posts
  WHERE title = 'A rival for your week' AND created_at = '2026-11-23T12:09:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Tests that post themselves', 'Signed in, a test on the main page with a board''s exact settings can go on that board when it ends, and the card says where it went. The first test after the page opens does not. A switch on your account page keeps all your runs off the boards.', 'live', '["typing-test","compete","settings"]', 'release-149', 0, '2026-11-23T12:10:00.000Z', '2026-11-23T12:10:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Tests that post themselves'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-23T12:10:00.000Z' FROM board_posts
  WHERE title = 'Tests that post themselves' AND created_at = '2026-11-23T12:10:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'GuerillaCoin', 'Missions, achievements, and service milestones earn GuerillaCoin, which you spend in the Shop on gear for your picture and on keyboards. Coins are earned by typing, and nothing they buy changes how the site works.', 'live', '["profiles"]', 'release-153', 0, '2026-11-23T12:11:00.000Z', '2026-11-23T12:11:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('GuerillaCoin'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-23T12:11:00.000Z' FROM board_posts
  WHERE title = 'GuerillaCoin' AND created_at = '2026-11-23T12:11:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Supply drops', 'Your first good run of a day drops a crate of GuerillaCoin onto your results card. A good run has at least 20 words and is a personal best, or is at your usual speed or faster at 96% accuracy or better.', 'live', '["typing-test","profiles"]', 'release-153', 0, '2026-11-23T12:12:00.000Z', '2026-11-23T12:12:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Supply drops'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-23T12:12:00.000Z' FROM board_posts
  WHERE title = 'Supply drops' AND created_at = '2026-11-23T12:12:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Your typing, work by work', 'Each book, story, poem, quote, and other named text from the site that you type keeps its own speed, accuracy, and time. See them in Stats, or on the page of a book or a poem you have typed.', 'live', '["library","stats"]', 'release-154', 0, '2026-11-23T12:13:00.000Z', '2026-11-23T12:13:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Your typing, work by work'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-23T12:13:00.000Z' FROM board_posts
  WHERE title = 'Your typing, work by work' AND created_at = '2026-11-23T12:13:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Daily and weekly challenges', 'One challenge for the day and one for the week lead the challenges page, the same for everyone on the same date. The day''s card counts the days you have cleared in a row.', 'live', '["lessons"]', 'release-156', 0, '2026-11-23T12:14:00.000Z', '2026-11-23T12:14:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Daily and weekly challenges'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-23T12:14:00.000Z' FROM board_posts
  WHERE title = 'Daily and weekly challenges' AND created_at = '2026-11-23T12:14:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Live speed and a quiet screen', 'Turn on live speed, accuracy, or burst above the text, or leave only the time or words left. While you type, the rest of the page fades out of the way.', 'live', '["typing-test","settings"]', 'release-163', 0, '2026-11-23T12:15:00.000Z', '2026-11-23T12:15:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Live speed and a quiet screen'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-23T12:15:00.000Z' FROM board_posts
  WHERE title = 'Live speed and a quiet screen' AND created_at = '2026-11-23T12:15:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Ciphers', 'A short sentence arrives in cipher, and you decode it by typing its plain letters. Play five dispatches, a 60-second Sprint, or the Daily, the same for everyone.', 'live', '["games"]', 'release-167', 0, '2026-11-24T12:00:00.000Z', '2026-11-24T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Ciphers'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-24T12:00:00.000Z' FROM board_posts
  WHERE title = 'Ciphers' AND created_at = '2026-11-24T12:00:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Game leaderboards', 'With an account, a round posts itself to its game''s board when it ends, once the site has checked it. Boards run for this week and for all time, except Ciphers'' Daily, which has boards for today and for all time.', 'live', '["games","compete"]', 'release-169', 0, '2026-11-24T12:01:00.000Z', '2026-11-24T12:01:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Game leaderboards'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-24T12:01:00.000Z' FROM board_posts
  WHERE title = 'Game leaderboards' AND created_at = '2026-11-24T12:01:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Trade gear with other people', 'With an account, trade an item for another item or for GuerillaCoin. List one for everyone or for friends only, take an offer or counter it once, and the swap happens all at once.', 'live', '["friends","profiles"]', 'release-170', 0, '2026-11-24T12:02:00.000Z', '2026-11-24T12:02:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Trade gear with other people'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-24T12:02:00.000Z' FROM board_posts
  WHERE title = 'Trade gear with other people' AND created_at = '2026-11-24T12:02:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Country flags for your picture', 'The Shop has a flag for every country and territory, to fly on your picture. With an account, a small flag shows beside your codename too, and you can turn that off.', 'live', '["profiles"]', 'release-173', 0, '2026-11-24T12:03:00.000Z', '2026-11-24T12:03:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Country flags for your picture'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-24T12:03:00.000Z' FROM board_posts
  WHERE title = 'Country flags for your picture' AND created_at = '2026-11-24T12:03:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Mental math', 'A problem appears, you type the answer, and the next one follows. Choose the operations, the size of the numbers, and a time or a number of problems.', 'live', '["typing-test"]', 'release-174', 0, '2026-11-24T12:04:00.000Z', '2026-11-24T12:04:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Mental math'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-24T12:04:00.000Z' FROM board_posts
  WHERE title = 'Mental math' AND created_at = '2026-11-24T12:04:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Effects for finished words', 'Make each finished word fade, burn, float away, or crumble, or make letters glow as you type them. All of it is off until you choose it.', 'live', '["typing-test","look-and-sound"]', 'release-175', 0, '2026-11-24T12:05:00.000Z', '2026-11-24T12:05:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Effects for finished words'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-24T12:05:00.000Z' FROM board_posts
  WHERE title = 'Effects for finished words' AND created_at = '2026-11-24T12:05:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Camps for small groups of friends', 'With an account, make a camp of up to eight friends and see what you typed together this week. A camp can also read one book together, a chapter each week.', 'live', '["library","compete","friends"]', 'release-176', 0, '2026-11-24T12:06:00.000Z', '2026-11-24T12:06:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Camps for small groups of friends'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-24T12:06:00.000Z' FROM board_posts
  WHERE title = 'Camps for small groups of friends' AND created_at = '2026-11-24T12:06:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Capitals and element quizzes', 'Type the capital of a country or the name of an element, or turn either quiz around. Run a set number of questions or against the clock, and see the ones you missed.', 'live', '["typing-test","games"]', 'release-177', 0, '2026-11-24T12:07:00.000Z', '2026-11-24T12:07:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Capitals and element quizzes'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-24T12:07:00.000Z' FROM board_posts
  WHERE title = 'Capitals and element quizzes' AND created_at = '2026-11-24T12:07:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Spelling bee', 'Your device says a word aloud and you type it. Choose common, harder, or the hardest words, and hear a word again when you need to.', 'live', '["typing-test","games","accessibility"]', 'release-177', 0, '2026-11-24T12:08:00.000Z', '2026-11-24T12:08:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Spelling bee'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-24T12:08:00.000Z' FROM board_posts
  WHERE title = 'Spelling bee' AND created_at = '2026-11-24T12:08:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Counting runs and sprints', 'Count up, in Roman numerals or binary, or type the primes and the Fibonacci numbers. Sprints have a finish, such as the alphabet, the periodic table, or the countries from A to Z.', 'live', '["typing-test"]', 'release-178', 0, '2026-11-24T12:09:00.000Z', '2026-11-24T12:09:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Counting runs and sprints'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-24T12:09:00.000Z' FROM board_posts
  WHERE title = 'Counting runs and sprints' AND created_at = '2026-11-24T12:09:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Endless digits of pi', 'Type the digits of pi, e, the golden ratio, or the square root of 2 for as long as you can keep them right, shown ahead or from memory. A faint cursor can follow your best run.', 'live', '["typing-test"]', 'release-178', 0, '2026-11-24T12:10:00.000Z', '2026-11-24T12:10:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Endless digits of pi'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-24T12:10:00.000Z' FROM board_posts
  WHERE title = 'Endless digits of pi' AND created_at = '2026-11-24T12:10:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Every mode in one list', 'The Mode button on the typing test names your mode and opens every other: tests, quizzes, numbers, endless runs, and words and sayings. The Every mode page lists all but the tests, in groups.', 'live', '["typing-test"]', 'release-185', 0, '2026-11-28T12:00:00.000Z', '2026-11-28T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Every mode in one list'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-28T12:00:00.000Z' FROM board_posts
  WHERE title = 'Every mode in one list' AND created_at = '2026-11-28T12:00:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Cursors and personal best effects', 'The Shop sells cursors for the typing test and effects that play once on the results card when you set a personal best. Effects hold still if your device asks for less motion.', 'live', '["typing-test","profiles","look-and-sound"]', 'release-195', 0, '2026-11-28T12:01:00.000Z', '2026-11-28T12:01:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Cursors and personal best effects'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-28T12:01:00.000Z' FROM board_posts
  WHERE title = 'Cursors and personal best effects' AND created_at = '2026-11-28T12:01:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Gear you can only earn', 'Some things are never sold. A long streak, Legend rank, a finished course, or a spotless fast run earns its own frame, effect, or keyboard part.', 'live', '["stats","profiles"]', 'release-195', 0, '2026-11-28T12:02:00.000Z', '2026-11-28T12:02:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Gear you can only earn'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-28T12:02:00.000Z' FROM board_posts
  WHERE title = 'Gear you can only earn' AND created_at = '2026-11-28T12:02:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'The Shop', 'Spend your GuerillaCoin on hats, glasses, gear, frames, bandanas, and more for your picture. Try a thing on before you buy it, and sell it back later for half the coins.', 'live', '["profiles","look-and-sound"]', 'release-196', 0, '2026-11-29T12:00:00.000Z', '2026-11-29T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('The Shop'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-29T12:00:00.000Z' FROM board_posts
  WHERE title = 'The Shop' AND created_at = '2026-11-29T12:00:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Ranked runs', 'With an account, type a text the site picks, and the server replays your keystrokes and posts the run to its board. Each card shows your best, your place, what the next place takes, and a button to start.', 'live', '["typing-test","compete"]', 'release-202', 0, '2026-11-29T12:01:00.000Z', '2026-11-29T12:01:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Ranked runs'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-29T12:01:00.000Z' FROM board_posts
  WHERE title = 'Ranked runs' AND created_at = '2026-11-29T12:01:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Discover people', 'Discover suggests people to add to your account and says why: friends in common, a duel or race you shared, a camp, a speed near yours, or a book your camps are both reading. Nobody becomes a friend unless they say yes, and you can leave yourself out.', 'live', '["friends"]', 'release-203', 0, '2026-11-29T12:02:00.000Z', '2026-11-29T12:02:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Discover people'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-29T12:02:00.000Z' FROM board_posts
  WHERE title = 'Discover people' AND created_at = '2026-11-29T12:02:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'High contrast themes and large print', 'Choose black on white, white on black, or a warm large print theme. The site also follows your device''s own high contrast mode.', 'live', '["look-and-sound","accessibility"]', 'release-204', 0, '2026-11-29T12:03:00.000Z', '2026-11-29T12:03:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('High contrast themes and large print'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-29T12:03:00.000Z' FROM board_posts
  WHERE title = 'High contrast themes and large print' AND created_at = '2026-11-29T12:03:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Word chain', 'Type a word that starts with the last letter of the word before, and keep the chain going. A word that does not count says why, and your longest chain is your best.', 'live', '["typing-test","games"]', 'release-210', 0, '2026-11-29T12:04:00.000Z', '2026-11-29T12:04:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Word chain'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-29T12:04:00.000Z' FROM board_posts
  WHERE title = 'Word chain' AND created_at = '2026-11-29T12:04:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'type', 'Proverbs and riddles to browse', 'Browse old English proverbs by word or subject, or old riddles by book. A riddle''s answer stays hidden until you ask for it, and you type the answer to solve it.', 'live', '["library"]', 'release-215', 0, '2026-11-29T12:05:00.000Z', '2026-11-29T12:05:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Proverbs and riddles to browse'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-29T12:05:00.000Z' FROM board_posts
  WHERE title = 'Proverbs and riddles to browse' AND created_at = '2026-11-29T12:05:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Number pad', 'Type columns of whole numbers or decimals, pressing Enter or Space after each. The results show keystrokes per hour as well as speed, and the top number row works too.', 'live', '["typing-test"]', 'release-217', 0, '2026-11-29T12:06:00.000Z', '2026-11-29T12:06:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Number pad'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-29T12:06:00.000Z' FROM board_posts
  WHERE title = 'Number pad' AND created_at = '2026-11-29T12:06:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Words blurred until you start', 'On a computer, the words stay blurred until the test has your keyboard, so you cannot learn them by heart first. A setting turns this off.', 'live', '["typing-test","settings"]', 'release-221', 0, '2026-11-29T12:07:00.000Z', '2026-11-29T12:07:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Words blurred until you start'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-29T12:07:00.000Z' FROM board_posts
  WHERE title = 'Words blurred until you start' AND created_at = '2026-11-29T12:07:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Mission log', 'Stats keeps a record of the missions you have completed, your longest run of daily missions, and the campaigns you finished, month by month.', 'live', '["stats"]', 'release-223', 0, '2026-11-30T12:00:00.000Z', '2026-11-30T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Mission log'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-30T12:00:00.000Z' FROM board_posts
  WHERE title = 'Mission log' AND created_at = '2026-11-30T12:00:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Pinned and recent setups', 'Pin a test, a lesson, a game, or a book, and start it again with one press. The last things you started are listed too.', 'live', '["typing-test","settings"]', 'release-228', 0, '2026-11-30T12:01:00.000Z', '2026-11-30T12:01:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Pinned and recent setups'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-30T12:01:00.000Z' FROM board_posts
  WHERE title = 'Pinned and recent setups' AND created_at = '2026-11-30T12:01:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Share a test as you set it up', 'Send a link to a test with its length, word list, punctuation, numbers, and modifiers. Whoever opens it types that test, and their own settings stay as they are unless they choose to keep yours.', 'live', '["typing-test","sharing"]', 'release-228', 0, '2026-11-30T12:02:00.000Z', '2026-11-30T12:02:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Share a test as you set it up'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-30T12:02:00.000Z' FROM board_posts
  WHERE title = 'Share a test as you set it up' AND created_at = '2026-11-30T12:02:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'type', 'The whole dictionary, A to Z', 'Browse Webster''s dictionary of 1913 by letter or find a word. Type any sense as a test, star the entries you like, and see which ones you have typed.', 'live', '["typing-test","library"]', 'release-236', 0, '2026-11-30T12:03:00.000Z', '2026-11-30T12:03:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('The whole dictionary, A to Z'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-30T12:03:00.000Z' FROM board_posts
  WHERE title = 'The whole dictionary, A to Z' AND created_at = '2026-11-30T12:03:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Game bests in Stats', 'For each game and mode you have played, the Games report shows your best score, the rounds kept, your wins where a round can be won, and the day you last played.', 'live', '["stats","games"]', 'release-242', 0, '2026-11-30T12:04:00.000Z', '2026-11-30T12:04:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Game bests in Stats'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-30T12:04:00.000Z' FROM board_posts
  WHERE title = 'Game bests in Stats' AND created_at = '2026-11-30T12:04:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Profiles and backups', 'Keep a separate profile for each person who types in this browser. Save every profile to one file, and bring it into another browser later; importing a profile you already have merges its runs and bests.', 'live', '["profiles","settings"]', 'release-245', 0, '2026-11-30T12:05:00.000Z', '2026-11-30T12:05:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Profiles and backups'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-30T12:05:00.000Z' FROM board_posts
  WHERE title = 'Profiles and backups' AND created_at = '2026-11-30T12:05:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'A touch typing course', 'Lessons teach touch typing in order, from one key on the home row to passages of prose, poetry, and speeches. Each uses the keys it teaches and those taught before, and nothing is locked, so you can start wherever you like.', 'live', '["lessons"]', 'release-247', 0, '2026-11-30T12:06:00.000Z', '2026-11-30T12:06:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('A touch typing course'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-30T12:06:00.000Z' FROM board_posts
  WHERE title = 'A touch typing course' AND created_at = '2026-11-30T12:06:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Adaptive practice', 'Adaptive practice draws words that lean on the keys and pairs of letters you miss most, judged from your recent typing. It sets no personal best, so you can work on weak spots without watching a record.', 'live', '["lessons"]', 'release-247', 0, '2026-11-30T12:07:00.000Z', '2026-11-30T12:07:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Adaptive practice'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-30T12:07:00.000Z' FROM board_posts
  WHERE title = 'Adaptive practice' AND created_at = '2026-11-30T12:07:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'type', 'Code word lists', 'Type real tokens of programming languages such as JavaScript, Python, Rust, SQL, and Bash, from keywords to common names.', 'live', '["typing-test","languages"]', 'release-247', 0, '2026-11-30T12:08:00.000Z', '2026-11-30T12:08:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Code word lists'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-30T12:08:00.000Z' FROM board_posts
  WHERE title = 'Code word lists' AND created_at = '2026-11-30T12:08:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Lesson pass marks and reviews', 'Each lesson asks for 95% accuracy at a speed that rises stage by stage, and the results card says which part you missed. A short review follows every fifth lesson, and a lesson you did not pass comes back on a later day.', 'live', '["lessons"]', 'release-247', 0, '2026-11-30T12:09:00.000Z', '2026-11-30T12:09:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Lesson pass marks and reviews'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-30T12:09:00.000Z' FROM board_posts
  WHERE title = 'Lesson pass marks and reviews' AND created_at = '2026-11-30T12:09:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Keyboard heatmap and slowest keys', 'Your keyboard is colored by speed, errors, or mastery, and each key shows what you typed in its place. A list ranks your slowest keys, with a button under it that starts adaptive practice.', 'live', '["stats"]', 'release-255', 0, '2026-11-30T12:10:00.000Z', '2026-11-30T12:10:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Keyboard heatmap and slowest keys'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-30T12:10:00.000Z' FROM board_posts
  WHERE title = 'Keyboard heatmap and slowest keys' AND created_at = '2026-11-30T12:10:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Personal bests and their history', 'Stats lists your best test for each setup, with its speed, accuracy, and date. Open a best to see the runs that raised it. After a test that sets none, the results card shows your best and usual speed there.', 'live', '["stats"]', 'release-255', 0, '2026-11-30T12:11:00.000Z', '2026-11-30T12:11:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Personal bests and their history'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-30T12:11:00.000Z' FROM board_posts
  WHERE title = 'Personal bests and their history' AND created_at = '2026-11-30T12:11:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Run history you can filter', 'History lists your kept runs. Sort and filter them by mode, word list, length, tag, or date, save a filter for later, share a run, and export the rows as a CSV file.', 'live', '["stats"]', 'release-255', 0, '2026-11-30T12:12:00.000Z', '2026-11-30T12:12:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Run history you can filter'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-30T12:12:00.000Z' FROM board_posts
  WHERE title = 'Run history you can filter' AND created_at = '2026-11-30T12:12:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Training and lesson reports', 'Stats shows the letters you have opened in letter practice and how your confidence in them has moved, and lists each lesson you have practiced with your latest result, your best, and which way your speed is going.', 'live', '["lessons","stats"]', 'release-255', 0, '2026-11-30T12:13:00.000Z', '2026-11-30T12:13:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Training and lesson reports'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-30T12:13:00.000Z' FROM board_posts
  WHERE title = 'Training and lesson reports' AND created_at = '2026-11-30T12:13:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Which finger needs work', 'Fingers in Stats gives each finger''s error rate, average key time, and presses. Once there is enough to go on, one sentence names your weakest finger.', 'live', '["stats"]', 'release-255', 0, '2026-11-30T12:14:00.000Z', '2026-11-30T12:14:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Which finger needs work'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-30T12:14:00.000Z' FROM board_posts
  WHERE title = 'Which finger needs work' AND created_at = '2026-11-30T12:14:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Missed words and slow words', 'Stats keeps the words you mistype and the words you pause before. Practice either list with one press. A word leaves once you have typed it cleanly or without the pause often enough.', 'live', '["stats"]', 'release-256', 0, '2026-11-30T12:15:00.000Z', '2026-11-30T12:15:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Missed words and slow words'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-30T12:15:00.000Z' FROM board_posts
  WHERE title = 'Missed words and slow words' AND created_at = '2026-11-30T12:15:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Slowest letter pairs', 'Letters and words lists the pairs of letters you type slowest, each with its speed and error rate. Press a pair to see which letter before it slows you most.', 'live', '["stats"]', 'release-256', 0, '2026-11-30T12:16:00.000Z', '2026-11-30T12:16:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Slowest letter pairs'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-30T12:16:00.000Z' FROM board_posts
  WHERE title = 'Slowest letter pairs' AND created_at = '2026-11-30T12:16:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Speed over time', 'Progress in Stats draws your measured speed with a band that shows how sure the line is, and, given enough days, says whether you are rising, falling, or holding steady. All runs shows your speed by run, day, week, or month.', 'live', '["stats"]', 'release-256', 0, '2026-11-30T12:17:00.000Z', '2026-11-30T12:17:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Speed over time'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-30T12:17:00.000Z' FROM board_posts
  WHERE title = 'Speed over time' AND created_at = '2026-11-30T12:17:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Speed to two decimals', 'See your speed to two decimal places, or in whole numbers if you prefer. Choose wpm, characters per minute, or another unit, and your results and stats follow.', 'live', '["typing-test","stats","settings"]', 'release-257', 0, '2026-12-01T12:00:00.000Z', '2026-12-01T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Speed to two decimals'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-01T12:00:00.000Z' FROM board_posts
  WHERE title = 'Speed to two decimals' AND created_at = '2026-12-01T12:00:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Practice the keys you mix up', 'Errors, in Stats, names the pairs of letters you type in each other''s place, such as r and t. Press a pair for a short drill that sets the two side by side.', 'live', '["lessons","stats"]', 'release-260', 0, '2026-12-01T12:01:00.000Z', '2026-12-01T12:01:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Practice the keys you mix up'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-01T12:01:00.000Z' FROM board_posts
  WHERE title = 'Practice the keys you mix up' AND created_at = '2026-12-01T12:01:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'type', 'Famous letters to type', 'Type a letter whole, as its edition printed it, among them letters by Abraham Lincoln, Abigail Adams, John Keats, and Jane Austen. Search by writer, recipient, or year.', 'live', '["library"]', 'release-262', 0, '2026-12-01T12:02:00.000Z', '2026-12-01T12:02:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Famous letters to type'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-01T12:02:00.000Z' FROM board_posts
  WHERE title = 'Famous letters to type' AND created_at = '2026-12-01T12:02:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'type', 'Greek, Norse, and Arthurian myths', 'Type a myth whole, as Thomas Bulfinch told it, and come back later to a long one. Most have an old painting or print, and a list lets you pick by tradition.', 'live', '["library"]', 'release-262', 0, '2026-12-01T12:03:00.000Z', '2026-12-01T12:03:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Greek, Norse, and Arthurian myths'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-01T12:03:00.000Z' FROM board_posts
  WHERE title = 'Greek, Norse, and Arthurian myths' AND created_at = '2026-12-01T12:03:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'type', 'Recipes', 'Type a recipe from Fannie Farmer''s old cookbook: its title, its ingredients one to a line, and its method. It is good practice for figures, fractions, and measures.', 'live', '["typing-test","library"]', 'release-263', 0, '2026-12-01T12:04:00.000Z', '2026-12-01T12:04:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Recipes'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-01T12:04:00.000Z' FROM board_posts
  WHERE title = 'Recipes' AND created_at = '2026-12-01T12:04:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Word ladder', 'Change one word into another a letter at a time, with a real word at every step. Climb today''s ladder, the same for everyone, or any other.', 'live', '["typing-test","games"]', 'release-263', 0, '2026-12-01T12:05:00.000Z', '2026-12-01T12:05:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Word ladder'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-01T12:05:00.000Z' FROM board_posts
  WHERE title = 'Word ladder' AND created_at = '2026-12-01T12:05:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', '911 dispatcher', 'A made-up caller reports an emergency in your device''s voice, and you type what you hear into a call taker''s fields. A score and your time follow each call.', 'live', '["typing-test"]', 'release-265', 0, '2026-12-01T12:06:00.000Z', '2026-12-01T12:06:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('911 dispatcher'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-01T12:06:00.000Z' FROM board_posts
  WHERE title = '911 dispatcher' AND created_at = '2026-12-01T12:06:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'type', 'Conversations from novels and stories', 'The dialogue page lists the novels and short stories that have dialogue. Open one to see its conversations in order, by chapter, and type any of them.', 'live', '["typing-test","library"]', 'release-267', 0, '2026-12-01T12:07:00.000Z', '2026-12-01T12:07:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Conversations from novels and stories'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-01T12:07:00.000Z' FROM board_posts
  WHERE title = 'Conversations from novels and stories' AND created_at = '2026-12-01T12:07:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Season honors', 'With an account, the top three of a season on each ranked run''s board, and on the Service board, earn a badge and a title, kept for good. Your public page shows them unless you turn that off.', 'live', '["compete","profiles"]', 'release-270', 0, '2026-12-01T12:08:00.000Z', '2026-12-01T12:08:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Season honors'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-01T12:08:00.000Z' FROM board_posts
  WHERE title = 'Season honors' AND created_at = '2026-12-01T12:08:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Weekly operations and season missions', 'Each week''s campaign has a name and a theme, such as a week in the library. Each season also has a long mission that earns a badge, listed on the Missions page.', 'live', '["stats","profiles"]', 'release-270', 0, '2026-12-01T12:09:00.000Z', '2026-12-01T12:09:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Weekly operations and season missions'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-01T12:09:00.000Z' FROM board_posts
  WHERE title = 'Weekly operations and season missions' AND created_at = '2026-12-01T12:09:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'type', 'Quotes to search and type', 'Search the quotes by their words, authors, works, or years, and type any one. Today''s quote is the same for everyone, and Repeat quotes in Settings lets you try one again after a restart.', 'live', '["typing-test","library"]', 'release-273', 0, '2026-12-01T12:10:00.000Z', '2026-12-01T12:10:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Quotes to search and type'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-01T12:10:00.000Z' FROM board_posts
  WHERE title = 'Quotes to search and type' AND created_at = '2026-12-01T12:10:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'type', 'The 1911 encyclopedia', 'Look up an article of the eleventh edition of the Encyclopedia Britannica, printed in 1910 and 1911, and type its opening paragraph or the whole of it. Your place is kept to the character.', 'live', '["typing-test","library"]', 'release-274', 0, '2026-12-01T12:11:00.000Z', '2026-12-01T12:11:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('The 1911 encyclopedia'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-01T12:11:00.000Z' FROM board_posts
  WHERE title = 'The 1911 encyclopedia' AND created_at = '2026-12-01T12:11:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Restart or skip in long texts', 'In a book, a poem, or your own text, restart the paragraph you are on or skip a sentence or paragraph. A skipped part counts toward nothing.', 'live', '["typing-test","library","your-texts"]', 'release-281', 0, '2026-12-05T12:00:00.000Z', '2026-12-05T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Restart or skip in long texts'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-05T12:00:00.000Z' FROM board_posts
  WHERE title = 'Restart or skip in long texts' AND created_at = '2026-12-05T12:00:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Keyboards you own', 'Buy a keyboard with GuerillaCoin or earn one by practice, then use it: it gives its look to the keyboard under your typing text and the key map in Stats, on whatever layout you type. Its parts work in your own builds too.', 'live', '["profiles","look-and-sound"]', 'release-303', 0, '2026-12-06T12:00:00.000Z', '2026-12-06T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Keyboards you own'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-06T12:00:00.000Z' FROM board_posts
  WHERE title = 'Keyboards you own' AND created_at = '2026-12-06T12:00:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'On-screen keyboard', 'Turn on a keyboard under the text that lights the next key and its finger and shows your mistakes on the keys. Choose its shape, size, labels, and the layout it draws.', 'live', '["typing-test","settings","accessibility"]', 'release-304', 0, '2026-12-06T12:01:00.000Z', '2026-12-06T12:01:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('On-screen keyboard'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-06T12:01:00.000Z' FROM board_posts
  WHERE title = 'On-screen keyboard' AND created_at = '2026-12-06T12:01:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'type', 'Text of the year', 'With an account, type the one text that stands all year, the same for everyone, for a board of its own.', 'live', '["library","compete"]', 'release-310', 0, '2026-12-06T12:02:00.000Z', '2026-12-06T12:02:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Text of the year'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-06T12:02:00.000Z' FROM board_posts
  WHERE title = 'Text of the year' AND created_at = '2026-12-06T12:02:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Your place and the next one', 'With an account, the leaderboards show where you stand on a board, how far you are from the next place, and one button that starts that run. You can also type a whole codename to see that person''s place.', 'live', '["compete"]', 'release-310', 0, '2026-12-06T12:03:00.000Z', '2026-12-06T12:03:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Your place and the next one'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-06T12:03:00.000Z' FROM board_posts
  WHERE title = 'Your place and the next one' AND created_at = '2026-12-06T12:03:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Service board for effort', 'With an account, the Service board ranks the time you spend typing with care, today, this week, last week, and all time. Every kind of typing counts, games included, so speed is not the point.', 'live', '["stats","compete"]', 'release-311', 0, '2026-12-06T12:04:00.000Z', '2026-12-06T12:04:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Service board for effort'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-06T12:04:00.000Z' FROM board_posts
  WHERE title = 'Service board for effort' AND created_at = '2026-12-06T12:04:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Keyboard workbench', 'Build the look and feel of your on-screen keyboard: its form, legends, the way a key goes down, and its parts. Keep several builds and type on the one you choose.', 'live', '["typing-test","settings","look-and-sound"]', 'release-313', 0, '2026-12-06T12:05:00.000Z', '2026-12-06T12:05:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Keyboard workbench'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-06T12:05:00.000Z' FROM board_posts
  WHERE title = 'Keyboard workbench' AND created_at = '2026-12-06T12:05:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Key sounds', 'Hear a sound for every key, made in your browser or recorded, or one that sounds like the keyboard you built. A separate sound can mark mistakes, even on its own.', 'live', '["typing-test","settings","look-and-sound"]', 'release-314', 0, '2026-12-06T12:06:00.000Z', '2026-12-06T12:06:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Key sounds'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-06T12:06:00.000Z' FROM board_posts
  WHERE title = 'Key sounds' AND created_at = '2026-12-06T12:06:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Ranks you keep', 'Each rank is a name and an insignia for a band of levels, from Recruit to Legend and the grades above it. Earn one with ten runs at its level or higher, and you keep it, even in a slow week.', 'live', '["stats","profiles"]', 'release-316', 0, '2026-12-06T12:07:00.000Z', '2026-12-06T12:07:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Ranks you keep'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-06T12:07:00.000Z' FROM board_posts
  WHERE title = 'Ranks you keep' AND created_at = '2026-12-06T12:07:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Keyboard lights', 'Light the on-screen keyboard with a steady glow, a trail, a color for each finger, or heat on the keys you miss most. Quiet lights play while you type unless you ask for all of them.', 'live', '["typing-test","look-and-sound","accessibility"]', 'release-322', 0, '2026-12-06T12:08:00.000Z', '2026-12-06T12:08:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Keyboard lights'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-06T12:08:00.000Z' FROM board_posts
  WHERE title = 'Keyboard lights' AND created_at = '2026-12-06T12:08:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Service points', 'Every kind of typing earns service points: one for each second typed, less one for each percent of accuracy under 100. A run under 85% accuracy earns none. Weekly milestones earn GuerillaCoin.', 'live', '["stats","profiles"]', 'release-323', 0, '2026-12-06T12:09:00.000Z', '2026-12-06T12:09:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Service points'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-06T12:09:00.000Z' FROM board_posts
  WHERE title = 'Service points' AND created_at = '2026-12-06T12:09:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Hear a keyboard on a public page', 'With an account, your public page can show a keyboard you built in the workbench. A visitor can press Hear it to play a few keys and, when your best runs are shown, watch your fastest verified run typed out on it.', 'live', '["profiles","look-and-sound","sharing"]', 'release-324', 0, '2026-12-06T12:10:00.000Z', '2026-12-06T12:10:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Hear a keyboard on a public page'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-06T12:10:00.000Z' FROM board_posts
  WHERE title = 'Hear a keyboard on a public page' AND created_at = '2026-12-06T12:10:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Cursor styles', 'Choose the cursor''s shape, color, blink, thickness, and glide, or hide it and follow the colors of the text.', 'live', '["typing-test","look-and-sound"]', 'release-339', 0, '2026-12-07T12:00:00.000Z', '2026-12-07T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Cursor styles'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-07T12:00:00.000Z' FROM board_posts
  WHERE title = 'Cursor styles' AND created_at = '2026-12-07T12:00:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'More about this run', 'Open the results card further to see each word''s speed, a chart, the keys that slowed you, what the run earned, and how it compares with your recent runs.', 'live', '["typing-test","stats"]', 'release-342', 0, '2026-12-07T12:01:00.000Z', '2026-12-07T12:01:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('More about this run'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-07T12:01:00.000Z' FROM board_posts
  WHERE title = 'More about this run' AND created_at = '2026-12-07T12:01:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'The Pay book and the Service book', 'The Pay book lists every GuerillaCoin you earned and spent, with your balance. The Service book lists your service points week by week and run by run. Both export as CSV files.', 'live', '["stats","profiles"]', 'release-349', 0, '2026-12-08T12:00:00.000Z', '2026-12-08T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('The Pay book and the Service book'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-08T12:00:00.000Z' FROM board_posts
  WHERE title = 'The Pay book and the Service book' AND created_at = '2026-12-08T12:00:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Achievements', 'Earn achievements for speed, accuracy, streaks, books, games, and more. They are grouped into families, and Next up shows the goals you are nearest to.', 'live', '["stats","games","profiles"]', 'release-353', 0, '2026-12-09T12:00:00.000Z', '2026-12-09T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Achievements'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-09T12:00:00.000Z' FROM board_posts
  WHERE title = 'Achievements' AND created_at = '2026-12-09T12:00:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Ribbons and medals', 'Your first achievement in a family gives you its ribbon, brass keycaps on it show how far you have come, and a medal comes near the top. Choose which ones you wear under your rank.', 'live', '["stats","profiles"]', 'release-362', 0, '2026-12-09T12:01:00.000Z', '2026-12-09T12:01:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Ribbons and medals'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-09T12:01:00.000Z' FROM board_posts
  WHERE title = 'Ribbons and medals' AND created_at = '2026-12-09T12:01:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Results card your way', 'Start from a Minimal, Standard, or Everything results card, or pick its top numbers, its parts and their order, and how the chart is drawn.', 'live', '["typing-test","settings"]', 'release-366', 0, '2026-12-09T12:02:00.000Z', '2026-12-09T12:02:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Results card your way'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-09T12:02:00.000Z' FROM board_posts
  WHERE title = 'Results card your way' AND created_at = '2026-12-09T12:02:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'A page of typing games', 'The Games page holds every game and its modes, with your best in each. Play a random game if you cannot choose.', 'live', '["games"]', 'release-375', 0, '2026-12-10T12:00:00.000Z', '2026-12-10T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('A page of typing games'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-10T12:00:00.000Z' FROM board_posts
  WHERE title = 'A page of typing games' AND created_at = '2026-12-10T12:00:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Rematch or pass a duel on', 'With an account, ask for a rematch after a duel. It works without being friends after an open duel, unless the other person turned that off. A counted run on a duel you took from a link can be passed on as your own duel.', 'live', '["compete","friends"]', 'release-405', 0, '2026-12-10T12:01:00.000Z', '2026-12-10T12:01:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Rematch or pass a duel on'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-10T12:01:00.000Z' FROM board_posts
  WHERE title = 'Rematch or pass a duel on' AND created_at = '2026-12-10T12:01:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Change settings from Search', 'Type a setting or one of its values into Search and press Enter to change it, for example a theme or a keyboard layout. You can start a test the same way, and undo a change at once.', 'live', '["settings","help"]', 'release-413', 0, '2026-12-11T12:00:00.000Z', '2026-12-11T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Change settings from Search'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-11T12:00:00.000Z' FROM board_posts
  WHERE title = 'Change settings from Search' AND created_at = '2026-12-11T12:00:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Search the whole site', 'Press the slash key or Search to find pages, settings, lessons, books, quotes, and dictionary words from one box. It forgives a misspelled word, and before you type it offers the places you are likely to want next.', 'live', '["help"]', 'release-413', 0, '2026-12-11T12:01:00.000Z', '2026-12-11T12:01:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Search the whole site'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-11T12:01:00.000Z' FROM board_posts
  WHERE title = 'Search the whole site' AND created_at = '2026-12-11T12:01:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Duels on the same text', 'With an account, you and another person each type the same text once, and the faster run wins, unless you gave a handicap. The Duels page holds the ones waiting for you, your own, your record, and ones anyone can take.', 'live', '["compete","friends"]', 'release-417', 0, '2026-12-11T12:02:00.000Z', '2026-12-11T12:02:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Duels on the same text'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-11T12:02:00.000Z' FROM board_posts
  WHERE title = 'Duels on the same text' AND created_at = '2026-12-11T12:02:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Today''s duel', 'With an account, type the daily text once a day against a counted run that is usually a little faster than your average. It needs no friend and no link, and a day you miss costs nothing.', 'live', '["compete"]', 'release-418', 0, '2026-12-11T12:03:00.000Z', '2026-12-11T12:03:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Today''s duel'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-11T12:03:00.000Z' FROM board_posts
  WHERE title = 'Today''s duel' AND created_at = '2026-12-11T12:03:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Duel with the run you typed', 'With an account, press Duel after a plain words test of 10, 25, 50, or 100 words, or after a quote with its own board. Turn off Live and choose who gets it. That run becomes the duel, so there is no second run to type.', 'live', '["compete","friends","sharing"]', 'release-419', 0, '2026-12-11T12:04:00.000Z', '2026-12-11T12:04:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Duel with the run you typed'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-11T12:04:00.000Z' FROM board_posts
  WHERE title = 'Duel with the run you typed' AND created_at = '2026-12-11T12:04:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Tape', 'Show a test as a single line of words that scrolls past the cursor. You choose where the cursor stays and whether the line moves by letter or by word.', 'live', '["typing-test"]', 'release-421', 0, '2026-12-11T12:05:00.000Z', '2026-12-11T12:05:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Tape'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-11T12:05:00.000Z' FROM board_posts
  WHERE title = 'Tape' AND created_at = '2026-12-11T12:05:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'A guide to every part of the site', 'The guide explains the site in short pages, one subject to a page, with pictures and charts, and it has its own search. The information button on a page opens the first words on that subject right there.', 'live', '["help"]', 'release-425', 0, '2026-12-11T12:06:00.000Z', '2026-12-11T12:06:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('A guide to every part of the site'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-11T12:06:00.000Z' FROM board_posts
  WHERE title = 'A guide to every part of the site' AND created_at = '2026-12-11T12:06:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Turn motion off', 'One switch stops the fades, slides, and moving pictures, so pages and menus change at once. A device set to reduce motion gets this without asking.', 'live', '["settings","accessibility"]', 'release-427', 0, '2026-12-11T12:07:00.000Z', '2026-12-11T12:07:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Turn motion off'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-11T12:07:00.000Z' FROM board_posts
  WHERE title = 'Turn motion off' AND created_at = '2026-12-11T12:07:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Coach reads your stats', 'Coach, in the Learn menu, names what stands out in your typing, such as your weakest keys or what mistakes cost you, with one button to practice each. It reads only the stats kept in this browser and starts once you have 10 runs.', 'live', '["lessons","stats"]', 'release-430', 0, '2026-12-11T12:08:00.000Z', '2026-12-11T12:08:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Coach reads your stats'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-11T12:08:00.000Z' FROM board_posts
  WHERE title = 'Coach reads your stats' AND created_at = '2026-12-11T12:08:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Coaching after a run', 'When a run has something to show, More about this run says what its mistakes cost you and which key you missed most, with a button to practice each. Settings can turn it off.', 'live', '["typing-test","lessons"]', 'release-430', 0, '2026-12-11T12:09:00.000Z', '2026-12-11T12:09:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Coaching after a run'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-11T12:09:00.000Z' FROM board_posts
  WHERE title = 'Coaching after a run' AND created_at = '2026-12-11T12:09:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Drills by language', 'Each language with a 5,000-word list has drills of its own: its commonest letter pairs and groups of letters, and its words by rank.', 'live', '["lessons","languages"]', 'release-433', 0, '2026-12-12T12:00:00.000Z', '2026-12-12T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Drills by language'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-12T12:00:00.000Z' FROM board_posts
  WHERE title = 'Drills by language' AND created_at = '2026-12-12T12:00:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'A practice plan for the week', 'Once you have 10 runs, Coach makes a short plan of practice on your first visit each week, and its steps tick themselves as you type. You can tell it to favor learning the keys, speed, accuracy, or steadiness.', 'live', '["lessons","stats"]', 'release-437', 0, '2026-12-12T12:01:00.000Z', '2026-12-12T12:01:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('A practice plan for the week'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-12T12:01:00.000Z' FROM board_posts
  WHERE title = 'A practice plan for the week' AND created_at = '2026-12-12T12:01:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Export and back up your texts', 'Save one text as a plain text or Markdown file, or all of them in one backup with your places. Add the backup as you would any text, in this browser or another, to bring them back.', 'live', '["your-texts"]', 'release-440', 0, '2026-12-12T12:02:00.000Z', '2026-12-12T12:02:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Export and back up your texts'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-12T12:02:00.000Z' FROM board_posts
  WHERE title = 'Export and back up your texts' AND created_at = '2026-12-12T12:02:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'type', 'Today''s picks', 'The Today page offers a few texts each day, the same for everyone: a quote, verse, prose, a speech, and more, listed shortest first.', 'live', '["library"]', 'release-443', 0, '2026-12-12T12:03:00.000Z', '2026-12-12T12:03:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Today''s picks'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-12T12:03:00.000Z' FROM board_posts
  WHERE title = 'Today''s picks' AND created_at = '2026-12-12T12:03:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Track and share your day''s picks', 'A check marks each of the day''s picks you type, and rings show your last seven days, with no streak to lose. Every day has its own address, and Share today makes a picture of your marks.', 'live', '["library","sharing"]', 'release-445', 0, '2026-12-12T12:04:00.000Z', '2026-12-12T12:04:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Track and share your day''s picks'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-12T12:04:00.000Z' FROM board_posts
  WHERE title = 'Track and share your day''s picks' AND created_at = '2026-12-12T12:04:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Your items and saved outfits', 'Everything you bought or earned is in Your items, where you wear it or take it off. Save what you are wearing as a kit, and put the whole outfit back on with one press.', 'live', '["profiles"]', 'release-452', 0, '2026-12-12T12:05:00.000Z', '2026-12-12T12:05:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Your items and saved outfits'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-12T12:05:00.000Z' FROM board_posts
  WHERE title = 'Your items and saved outfits' AND created_at = '2026-12-12T12:05:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Assists for forgiving tests', 'Turn on help such as skipping punctuation, ignoring capitals, or making accents optional. An assisted test keeps personal bests of its own.', 'live', '["typing-test","settings","accessibility"]', 'release-461', 0, '2026-12-12T12:06:00.000Z', '2026-12-12T12:06:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Assists for forgiving tests'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-12T12:06:00.000Z' FROM board_posts
  WHERE title = 'Assists for forgiving tests' AND created_at = '2026-12-12T12:06:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Rule levels for harder tests', 'Expert fails a test when you leave a word wrong, and Master at the first wrong key. You can also require the opposite Shift for capitals, or set minimum speed, accuracy, and burst.', 'live', '["typing-test","settings"]', 'release-461', 0, '2026-12-12T12:07:00.000Z', '2026-12-12T12:07:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Rule levels for harder tests'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-12T12:07:00.000Z' FROM board_posts
  WHERE title = 'Rule levels for harder tests' AND created_at = '2026-12-12T12:07:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Standing duels from your bests', 'With an account, a new personal best on a plain words test of 10, 25, 50, or 100 words becomes a duel anyone with its link can try to beat. It shows on your public page, and you can turn it off.', 'live', '["compete","profiles"]', 'release-477', 0, '2026-12-12T12:08:00.000Z', '2026-12-12T12:08:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Standing duels from your bests'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-12T12:08:00.000Z' FROM board_posts
  WHERE title = 'Standing duels from your bests' AND created_at = '2026-12-12T12:08:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Live duels', 'With an account, you and another person type the same text at the same time and watch each other''s cursors move. A lobby and a countdown start you together, and you fix every mistake to finish.', 'live', '["compete","friends"]', 'release-479', 0, '2026-12-12T12:09:00.000Z', '2026-12-12T12:09:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Live duels'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-12T12:09:00.000Z' FROM board_posts
  WHERE title = 'Live duels' AND created_at = '2026-12-12T12:09:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Join a race without an account', 'Open a live duel''s link, or enter its code on the Race page, and you can race without an account, under a codename made for the visit. In the lobby and after, you can send short phrases from the site''s own list, or mute others.', 'live', '["compete","friends"]', 'release-480', 0, '2026-12-12T12:10:00.000Z', '2026-12-12T12:10:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Join a race without an account'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-12T12:10:00.000Z' FROM board_posts
  WHERE title = 'Join a race without an account' AND created_at = '2026-12-12T12:10:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Race several friends at once', 'With an account, start a live race for up to eight people. On a computer you see every cursor, and on a phone the one next ahead of you and the one next behind.', 'live', '["compete","friends"]', 'release-481', 0, '2026-12-12T12:11:00.000Z', '2026-12-12T12:11:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Race several friends at once'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-12T12:11:00.000Z' FROM board_posts
  WHERE title = 'Race several friends at once' AND created_at = '2026-12-12T12:11:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Watch a live race', 'Up to 20 people with a live race''s link can watch every cursor move, with no account, unless the person who made the race closes it. Follow keeps the text with the racer you pick.', 'live', '["compete"]', 'release-482', 0, '2026-12-12T12:12:00.000Z', '2026-12-12T12:12:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Watch a live race'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-12T12:12:00.000Z' FROM board_posts
  WHERE title = 'Watch a live race' AND created_at = '2026-12-12T12:12:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Race replays', 'With accounts, a finished live race can be played back with every slip and correction. Pause it, move along the bar, or change the speed. Settings can keep your cursor out of replays others watch.', 'live', '["compete"]', 'release-483', 0, '2026-12-12T12:13:00.000Z', '2026-12-12T12:13:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Race replays'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-12T12:13:00.000Z' FROM board_posts
  WHERE title = 'Race replays' AND created_at = '2026-12-12T12:13:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'A video of your run', 'Turn a run that has a replay into a short video, made on your own device. Then save it, or share it where your browser allows.', 'live', '["sharing"]', 'release-484', 0, '2026-12-12T12:14:00.000Z', '2026-12-12T12:14:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('A video of your run'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-12T12:14:00.000Z' FROM board_posts
  WHERE title = 'A video of your run' AND created_at = '2026-12-12T12:14:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Make a video of a race', 'From a race replay you can record a wide, square, or story video, drawn on your own device with every cursor and the result. You can leave your name out. Race replays come with accounts.', 'live', '["compete","sharing"]', 'release-484', 0, '2026-12-12T12:15:00.000Z', '2026-12-12T12:15:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Make a video of a race'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-12T12:15:00.000Z' FROM board_posts
  WHERE title = 'Make a video of a race' AND created_at = '2026-12-12T12:15:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'A page for each of your texts', 'Each text has a page with Continue, your speed and accuracy in it, the time left, and its chapters. Your texts opens on the one you typed last, and you can pin a text to the lessons page.', 'live', '["your-texts","stats"]', 'release-487', 0, '2026-12-12T12:16:00.000Z', '2026-12-12T12:16:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('A page for each of your texts'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-12T12:16:00.000Z' FROM board_posts
  WHERE title = 'A page for each of your texts' AND created_at = '2026-12-12T12:16:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Your own lessons', 'Turn on Save as lesson for any of your texts and it joins the lessons page. Work through it a segment at a time, and pick up where you stopped.', 'live', '["lessons","your-texts"]', 'release-487', 0, '2026-12-12T12:17:00.000Z', '2026-12-12T12:17:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Your own lessons'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-12T12:17:00.000Z' FROM board_posts
  WHERE title = 'Your own lessons' AND created_at = '2026-12-12T12:17:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Undo and restore removed texts', 'Remove a text and undo it at once, or put it back from Removed texts within 30 days, with your place and numbers as they were.', 'live', '["your-texts"]', 'release-488', 0, '2026-12-12T12:18:00.000Z', '2026-12-12T12:18:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Undo and restore removed texts'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-12T12:18:00.000Z' FROM board_posts
  WHERE title = 'Undo and restore removed texts' AND created_at = '2026-12-12T12:18:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Search and folders for your texts', 'Find a text by its title or by words inside it, sort your list, and file texts in folders. Search and sorting appear once you have four texts.', 'live', '["your-texts"]', 'release-489', 0, '2026-12-12T12:19:00.000Z', '2026-12-12T12:19:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Search and folders for your texts'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-12T12:19:00.000Z' FROM board_posts
  WHERE title = 'Search and folders for your texts' AND created_at = '2026-12-12T12:19:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Edit and copy your texts', 'Fix a typo, rename a chapter, or add a paragraph, and your place moves with the words. Long books can be edited a chapter at a time, and Duplicate makes a second copy.', 'live', '["your-texts"]', 'release-490', 0, '2026-12-12T12:20:00.000Z', '2026-12-12T12:20:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Edit and copy your texts'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-12T12:20:00.000Z' FROM board_posts
  WHERE title = 'Edit and copy your texts' AND created_at = '2026-12-12T12:20:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'More ways to type your texts', 'Take a minute-long passage, drill the words you missed most, or turn a text into a word test. You can also set how much one run holds: a page, a chapter, or a part.', 'live', '["typing-test","your-texts"]', 'release-491', 0, '2026-12-12T12:21:00.000Z', '2026-12-12T12:21:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('More ways to type your texts'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-12T12:21:00.000Z' FROM board_posts
  WHERE title = 'More ways to type your texts' AND created_at = '2026-12-12T12:21:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Type verse, code, and lists', 'A text of your own can be prose, verse, code, or a list. Verse keeps its lines and stanzas, code keeps its indentation without asking you to type it, and a list goes a line at a time.', 'live', '["your-texts"]', 'release-492', 0, '2026-12-12T12:22:00.000Z', '2026-12-12T12:22:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Type verse, code, and lists'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-12T12:22:00.000Z' FROM board_posts
  WHERE title = 'Type verse, code, and lists' AND created_at = '2026-12-12T12:22:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Your texts on every device', 'With an account, your texts, your place in each, their numbers, and their folders go to your other devices. A text too long for the account stays in the browser where you added it.', 'live', '["your-texts","profiles"]', 'release-493', 0, '2026-12-12T12:23:00.000Z', '2026-12-12T12:23:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Your texts on every device'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-12T12:23:00.000Z' FROM board_posts
  WHERE title = 'Your texts on every device' AND created_at = '2026-12-12T12:23:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Add your own texts', 'Paste a text or add a file, such as a Word document, an EPUB, or a PDF, and type it. Before you save, the page shows what you will type and lists what it changed along the way.', 'live', '["your-texts"]', 'release-494', 0, '2026-12-12T12:24:00.000Z', '2026-12-12T12:24:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Add your own texts'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-12T12:24:00.000Z' FROM board_posts
  WHERE title = 'Add your own texts' AND created_at = '2026-12-12T12:24:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Send a text to someone as a file', 'Send as a file saves a copy of a text that you pass on yourself, with its title and chapters but not your notes or numbers. Whoever opens it can save it or type it once.', 'live', '["your-texts","sharing"]', 'release-500', 0, '2026-12-13T12:00:00.000Z', '2026-12-13T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Send a text to someone as a file'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-13T12:00:00.000Z' FROM board_posts
  WHERE title = 'Send a text to someone as a file' AND created_at = '2026-12-13T12:00:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Right-to-left texts', 'Add a text in Arabic, Hebrew, Persian, or Urdu and type it right to left. Each paragraph goes the way its own letters do.', 'live', '["your-texts","languages"]', 'release-501', 0, '2026-12-13T12:01:00.000Z', '2026-12-13T12:01:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Right-to-left texts'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-13T12:01:00.000Z' FROM board_posts
  WHERE title = 'Right-to-left texts' AND created_at = '2026-12-13T12:01:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'type', 'Aesop''s fables to type', 'Fables and parables are short stories to type in one sitting, most with a moral and many with a picture. Filter them by length or by whether you have typed them.', 'live', '["library"]', 'release-502', 0, '2026-12-13T12:02:00.000Z', '2026-12-13T12:02:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Aesop''s fables to type'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-13T12:02:00.000Z' FROM board_posts
  WHERE title = 'Aesop''s fables to type' AND created_at = '2026-12-13T12:02:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'type', 'English idioms with their meanings', 'Each idiom is listed with its meaning. Search the sayings, their meanings, and topics, and press one to type it.', 'live', '["library"]', 'release-502', 0, '2026-12-13T12:03:00.000Z', '2026-12-13T12:03:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('English idioms with their meanings'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-13T12:03:00.000Z' FROM board_posts
  WHERE title = 'English idioms with their meanings' AND created_at = '2026-12-13T12:03:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Highlights and notes', 'Select words as you read to highlight them in one of four line styles, and write a note on a highlight or on a whole text. One page under You gathers them all, with a search and an export to Markdown or plain text.', 'live', '["library"]', 'release-502', 0, '2026-12-13T12:04:00.000Z', '2026-12-13T12:04:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Highlights and notes'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-13T12:04:00.000Z' FROM board_posts
  WHERE title = 'Highlights and notes' AND created_at = '2026-12-13T12:04:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'type', 'Lines of self-talk', 'Type short lines of courage and calm from writers of the past, such as Marcus Aurelius and Ralph Waldo Emerson. Filter them by writer or by theme.', 'live', '["library"]', 'release-502', 0, '2026-12-13T12:05:00.000Z', '2026-12-13T12:05:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Lines of self-talk'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-13T12:05:00.000Z' FROM board_posts
  WHERE title = 'Lines of self-talk' AND created_at = '2026-12-13T12:05:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'type', 'Nursery rhymes and tongue twisters', 'Type nursery rhymes, limericks, nonsense verse, and tongue twisters, each from a dated printing. Filter the rhymes by kind or writer, and the twisters by the sound they drill.', 'live', '["library"]', 'release-502', 0, '2026-12-13T12:06:00.000Z', '2026-12-13T12:06:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Nursery rhymes and tongue twisters'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-13T12:06:00.000Z' FROM board_posts
  WHERE title = 'Nursery rhymes and tongue twisters' AND created_at = '2026-12-13T12:06:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'type', 'Read and type Wikipedia articles', 'Search Wikipedia, open today''s featured article, or take a random one. Read it here or type it a page at a time, and go on later from where you stopped.', 'live', '["library"]', 'release-502', 0, '2026-12-13T12:07:00.000Z', '2026-12-13T12:07:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Read and type Wikipedia articles'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-13T12:07:00.000Z' FROM board_posts
  WHERE title = 'Read and type Wikipedia articles' AND created_at = '2026-12-13T12:07:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Read any text in the reader', 'Read a book, poem, article, or other library text as plain prose, a chapter or a paragraph at a time. It keeps your place, and Zen reading leaves only the text on the screen.', 'live', '["library","accessibility"]', 'release-502', 0, '2026-12-13T12:08:00.000Z', '2026-12-13T12:08:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Read any text in the reader'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-13T12:08:00.000Z' FROM board_posts
  WHERE title = 'Read any text in the reader' AND created_at = '2026-12-13T12:08:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'type', 'Songs and sea shanties', 'Type ballads, folk songs, sea songs, popular and stage songs, and national anthems, verse by verse. Your place is kept, and you can read a song before you type it.', 'live', '["library"]', 'release-502', 0, '2026-12-13T12:09:00.000Z', '2026-12-13T12:09:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Songs and sea shanties'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-13T12:09:00.000Z' FROM board_posts
  WHERE title = 'Songs and sea shanties' AND created_at = '2026-12-13T12:09:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'type', 'Speeches from every age', 'Type orations of Greece and Rome, sermons, speeches in parliaments and from the dock, and presidents'' addresses. Filter them by age, country, speaker, or kind.', 'live', '["library"]', 'release-502', 0, '2026-12-13T12:10:00.000Z', '2026-12-13T12:10:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Speeches from every age'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-13T12:10:00.000Z' FROM board_posts
  WHERE title = 'Speeches from every age' AND created_at = '2026-12-13T12:10:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Dictation from your own texts', 'Your device reads a few sentences of your text aloud, and you type what you hear. Choose Dictation on the text''s page.', 'live', '["your-texts","accessibility"]', 'release-505', 0, '2026-12-13T12:11:00.000Z', '2026-12-13T12:11:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Dictation from your own texts'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-13T12:11:00.000Z' FROM board_posts
  WHERE title = 'Dictation from your own texts' AND created_at = '2026-12-13T12:11:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Drills made from your typing', 'Three drills are built from what you have typed: your weakest keys, your weakest pairs of letters, and the words you have missed.', 'live', '["lessons","stats"]', 'release-510', 0, '2026-12-13T12:12:00.000Z', '2026-12-13T12:12:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Drills made from your typing'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-13T12:12:00.000Z' FROM board_posts
  WHERE title = 'Drills made from your typing' AND created_at = '2026-12-13T12:12:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Add a text from the share menu', 'Once the site is installed as an app, you can share words or a file to it from another app, where your device allows. Nothing is saved until you say so.', 'live', '["your-texts","sharing"]', 'release-512', 0, '2026-12-13T12:13:00.000Z', '2026-12-13T12:13:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Add a text from the share menu'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-13T12:13:00.000Z' FROM board_posts
  WHERE title = 'Add a text from the share menu' AND created_at = '2026-12-13T12:13:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Read a scanned PDF', 'Add a PDF that holds only pictures of pages, and a reader on your device turns them into words you can type. It reads English, and Edit lets you fix its mistakes.', 'live', '["your-texts"]', 'release-513', 0, '2026-12-13T12:14:00.000Z', '2026-12-13T12:14:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Read a scanned PDF'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-13T12:14:00.000Z' FROM board_posts
  WHERE title = 'Read a scanned PDF' AND created_at = '2026-12-13T12:14:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Time and word tests', 'Type against the clock or to a set number of words, with a preset length or one of your own. Options adds punctuation or numbers, and a timed test can run for hours.', 'live', '["typing-test"]', 'release-516', 0, '2026-12-14T12:00:00.000Z', '2026-12-14T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Time and word tests'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-14T12:00:00.000Z' FROM board_posts
  WHERE title = 'Time and word tests' AND created_at = '2026-12-14T12:00:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Tags on your runs', 'Choose tags such as warm-up or tired before you type, or add one afterward, and write your own. Stats compares your runs tag by tag.', 'live', '["typing-test","stats"]', 'release-517', 0, '2026-12-14T12:01:00.000Z', '2026-12-14T12:01:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Tags on your runs'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-14T12:01:00.000Z' FROM board_posts
  WHERE title = 'Tags on your runs' AND created_at = '2026-12-14T12:01:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Type without saving results', 'Turn off Save results in Options to type without keeping score. The run shows its card and is then forgotten, and a line above the test reminds you.', 'live', '["typing-test","settings"]', 'release-517', 0, '2026-12-14T12:02:00.000Z', '2026-12-14T12:02:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Type without saving results'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-14T12:02:00.000Z' FROM board_posts
  WHERE title = 'Type without saving results' AND created_at = '2026-12-14T12:02:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Presets of all your settings', 'Save how the site looks, how it sounds, and how a test goes under a name, then put it all back with one press.', 'live', '["settings","look-and-sound"]', 'release-518', 0, '2026-12-14T12:03:00.000Z', '2026-12-14T12:03:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Presets of all your settings'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-14T12:03:00.000Z' FROM board_posts
  WHERE title = 'Presets of all your settings' AND created_at = '2026-12-14T12:03:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Zen', 'Type with no clock, no goal, and no end, and stop when you like. Zen sets no personal best for a test, but it keeps bests of its own, such as your longest run.', 'live', '["typing-test","stats"]', 'release-520', 0, '2026-12-14T12:04:00.000Z', '2026-12-14T12:04:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Zen'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-14T12:04:00.000Z' FROM board_posts
  WHERE title = 'Zen' AND created_at = '2026-12-14T12:04:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Learn a new layout here', 'Turn on Emulate this layout in Settings and a physical keyboard types the layout you chose in your tests, whatever your system is set to. You can learn Dvorak or Colemak without installing anything. Games keep your system layout.', 'live', '["languages","settings"]', 'release-525', 0, '2026-12-14T12:05:00.000Z', '2026-12-14T12:05:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Learn a new layout here'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-14T12:05:00.000Z' FROM board_posts
  WHERE title = 'Learn a new layout here' AND created_at = '2026-12-14T12:05:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Site keyboard for phones', 'On a phone or tablet, type on the site''s own keyboard in the layout you chose, such as Dvorak or a language your device has no keyboard for. It starts off.', 'live', '["typing-test","languages","settings"]', 'release-525', 0, '2026-12-14T12:06:00.000Z', '2026-12-14T12:06:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Site keyboard for phones'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-14T12:06:00.000Z' FROM board_posts
  WHERE title = 'Site keyboard for phones' AND created_at = '2026-12-14T12:06:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Your own theme', 'Build a theme from eight colors and watch the whole site change as you pick them. Save it, or copy it as text for someone else to paste.', 'live', '["look-and-sound"]', 'release-525', 0, '2026-12-14T12:07:00.000Z', '2026-12-14T12:07:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Your own theme'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-14T12:07:00.000Z' FROM board_posts
  WHERE title = 'Your own theme' AND created_at = '2026-12-14T12:07:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Block and report', 'With an account, block someone to end any follow between you, delete what passed between you in the inbox, and hide their leaderboard entries from you. Report opens the contact form with the person named.', 'live', '["friends","help"]', 'release-528', 0, '2026-12-14T12:08:00.000Z', '2026-12-14T12:08:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Block and report'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-14T12:08:00.000Z' FROM board_posts
  WHERE title = 'Block and report' AND created_at = '2026-12-14T12:08:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Sign out everywhere or delete your account', 'If you lose a phone or leave a shared computer signed in, you can end your sign-in on every device at once. You can also delete your account and everything the server keeps for it; the progress in your browser stays.', 'live', '["profiles"]', 'release-530', 0, '2026-12-15T12:00:00.000Z', '2026-12-15T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Sign out everywhere or delete your account'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-15T12:00:00.000Z' FROM board_posts
  WHERE title = 'Sign out everywhere or delete your account' AND created_at = '2026-12-15T12:00:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Use it offline and install it', 'Pages you have opened stay in your browser, so you can open them again without a connection. You can also install the site as an app where your browser allows it.', 'live', '["accessibility","help"]', 'release-530', 0, '2026-12-15T12:01:00.000Z', '2026-12-15T12:01:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Use it offline and install it'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-15T12:01:00.000Z' FROM board_posts
  WHERE title = 'Use it offline and install it' AND created_at = '2026-12-15T12:01:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Use the site by keyboard', 'Every part of the site works from the keyboard, with shortcuts to open pages, search, and switch light and dark. Press the question mark for the list, or turn off the one-key shortcuts if they get in your way.', 'live', '["accessibility","help"]', 'release-530', 0, '2026-12-15T12:02:00.000Z', '2026-12-15T12:02:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Use the site by keyboard'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-15T12:02:00.000Z' FROM board_posts
  WHERE title = 'Use the site by keyboard' AND created_at = '2026-12-15T12:02:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Race whoever is online', 'With an account, see who is signed in now and ask them to race from the list or from their public page. You can stay off the list, or let only friends ask you.', 'live', '["compete","friends"]', 'release-539', 0, '2026-12-16T12:00:00.000Z', '2026-12-16T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Race whoever is online'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-16T12:00:00.000Z' FROM board_posts
  WHERE title = 'Race whoever is online' AND created_at = '2026-12-16T12:00:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Race now', 'With an account, one press on the Race page races you against people near your speed. A recording of an earlier run, marked as one, can fill an empty seat. A finished race earns GuerillaCoin, for up to 10 races a day.', 'live', '["compete"]', 'release-540', 0, '2026-12-16T12:01:00.000Z', '2026-12-16T12:01:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Race now'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-16T12:01:00.000Z' FROM board_posts
  WHERE title = 'Race now' AND created_at = '2026-12-16T12:01:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'The daily race', 'With an account, one live race a day starts at the same moment for everyone, on the Daily text. The Race page shows the time where you are. If you raced live in the last two weeks, your inbox reminds you about an hour before.', 'live', '["compete"]', 'release-542', 0, '2026-12-16T12:02:00.000Z', '2026-12-16T12:02:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('The daily race'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-16T12:02:00.000Z' FROM board_posts
  WHERE title = 'The daily race' AND created_at = '2026-12-16T12:02:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Race a past race', 'With an account, press Race this under a replay to type the same text against the racers as they typed it. If you were in the race, you can also ask the same people to race again.', 'live', '["compete"]', 'release-546', 0, '2026-12-16T12:03:00.000Z', '2026-12-16T12:03:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Race a past race'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-16T12:03:00.000Z' FROM board_posts
  WHERE title = 'Race a past race' AND created_at = '2026-12-16T12:03:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Race me links', 'With an account, beat your best on a plain words test of 10, 25, 50, or 100 words, or your recent average by five percent, and one press makes a link with that run to beat. If you are online, someone who opens it may ask to race you live.', 'live', '["compete","sharing"]', 'release-548', 0, '2026-12-16T12:04:00.000Z', '2026-12-16T12:04:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Race me links'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-16T12:04:00.000Z' FROM board_posts
  WHERE title = 'Race me links' AND created_at = '2026-12-16T12:04:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Open races you can join', 'With an account, the Race page lists live races with room for you, nearest your speed first. Group races you make are listed too, unless you turn that off.', 'live', '["compete"]', 'release-549', 0, '2026-12-16T12:05:00.000Z', '2026-12-16T12:05:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Open races you can join'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-16T12:05:00.000Z' FROM board_posts
  WHERE title = 'Open races you can join' AND created_at = '2026-12-16T12:05:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Activity calendar and run detail', 'A calendar shades each day by how much you typed. Choose a day to see its runs, then open a run for its figures and, for recent runs, its speed second by second and word by word.', 'live', '["stats"]', 'release-576', 0, '2026-12-20T12:00:00.000Z', '2026-12-20T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Activity calendar and run detail'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-20T12:00:00.000Z' FROM board_posts
  WHERE title = 'Activity calendar and run detail' AND created_at = '2026-12-20T12:00:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Your rating', 'With an account, your best runs add up to a rating for the season, and a harder text is worth more. You see your place, your public page shows the figures, and you can hide your rating whenever you like.', 'live', '["compete","profiles"]', 'release-578', 0, '2026-12-20T12:01:00.000Z', '2026-12-20T12:01:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Your rating'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-20T12:01:00.000Z' FROM board_posts
  WHERE title = 'Your rating' AND created_at = '2026-12-20T12:01:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Duel record and duel replays', 'With an account, the site keeps your count against each person you duel, seen only by the two of you. Open a recent duel to replay both runs together, or turn the record off in Settings.', 'live', '["compete","friends"]', 'release-583', 0, '2026-12-21T12:00:00.000Z', '2026-12-21T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Duel record and duel replays'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-21T12:00:00.000Z' FROM board_posts
  WHERE title = 'Duel record and duel replays' AND created_at = '2026-12-21T12:00:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Verified runs and reports', 'With an account, a rated run the server has replayed is marked Verified, and a run much faster than most waits for a check. You can report someone''s run on a board, in a race, or in a duel.', 'live', '["compete"]', 'release-590', 0, '2026-12-22T12:00:00.000Z', '2026-12-22T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Verified runs and reports'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-22T12:00:00.000Z' FROM board_posts
  WHERE title = 'Verified runs and reports' AND created_at = '2026-12-22T12:00:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Weekly leagues', 'With an account, each Monday after a week with a ranked run puts you on a board with people near your rating, in one of five leagues. Your best rated run of the week moves you up, keeps you, or moves you down. You can leave at any time.', 'live', '["compete"]', 'release-591', 0, '2026-12-22T12:01:00.000Z', '2026-12-22T12:01:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Weekly leagues'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-22T12:01:00.000Z' FROM board_posts
  WHERE title = 'Weekly leagues' AND created_at = '2026-12-22T12:01:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Levels and measured speed', 'Your level measures skill, not time spent. It comes from your measured speed, how fast you would type everyday text. Once that is known, the results card shows how far a run that counts moved it.', 'live', '["typing-test","stats"]', 'release-592', 0, '2026-12-22T12:02:00.000Z', '2026-12-22T12:02:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Levels and measured speed'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-22T12:02:00.000Z' FROM board_posts
  WHERE title = 'Levels and measured speed' AND created_at = '2026-12-22T12:02:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'type', 'Ranked dialogue and song verses', 'With an account, type a passage of dialogue from a book or a verse of a song as a ranked run. Both have boards of their own and count toward your rating.', 'live', '["library","compete"]', 'release-594', 0, '2026-12-22T12:03:00.000Z', '2026-12-22T12:03:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Ranked dialogue and song verses'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-22T12:03:00.000Z' FROM board_posts
  WHERE title = 'Ranked dialogue and song verses' AND created_at = '2026-12-22T12:03:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Replay that shows your mistakes', 'Watch a run typed again, with each letter colored by speed and a keyboard that warms under the keys. A list shows what each mistake cost you, and pressing one jumps to it.', 'live', '["typing-test","stats"]', 'release-597', 0, '2026-12-22T12:04:00.000Z', '2026-12-22T12:04:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Replay that shows your mistakes'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-22T12:04:00.000Z' FROM board_posts
  WHERE title = 'Replay that shows your mistakes' AND created_at = '2026-12-22T12:04:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Flags board', 'With an account, the Flags board lists the flags people fly beside their codenames, with how many fly each and their average rating. It counts only people who show a flag and have a rating this season. A flag says nothing about where a person lives.', 'live', '["compete","profiles"]', 'release-598', 0, '2026-12-22T12:05:00.000Z', '2026-12-22T12:05:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Flags board'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-22T12:05:00.000Z' FROM board_posts
  WHERE title = 'Flags board' AND created_at = '2026-12-22T12:05:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Read ahead and go back', 'Before your first key, scroll a long text to see what is coming. Previous text on the results card brings back the text you had before.', 'live', '["typing-test"]', 'release-599', 0, '2026-12-22T12:06:00.000Z', '2026-12-22T12:06:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Read ahead and go back'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-22T12:06:00.000Z' FROM board_posts
  WHERE title = 'Read ahead and go back' AND created_at = '2026-12-22T12:06:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'type', 'Themed word lists', 'Type the chemical elements, the constellations, dog breeds, birds of prey, musical instruments, the gods of Greece and Rome, sports, and more. Most themes also come in other languages, from Spanish and Polish to Arabic.', 'live', '["typing-test","languages"]', 'release-602', 0, '2026-12-22T12:07:00.000Z', '2026-12-22T12:07:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Themed word lists'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-22T12:07:00.000Z' FROM board_posts
  WHERE title = 'Themed word lists' AND created_at = '2026-12-22T12:07:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'type', 'Word lists to type', 'Choose the words a test draws from, from everyday English to rare words and the terms of law, medicine, or sailing. Find a list searches them by name, theme, or a word they hold, and your favorites and the last lists you typed come first. British spelling is one switch in Settings.', 'live', '["typing-test","languages"]', 'release-603', 0, '2026-12-22T12:08:00.000Z', '2026-12-22T12:08:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Word lists to type'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-22T12:08:00.000Z' FROM board_posts
  WHERE title = 'Word lists to type' AND created_at = '2026-12-22T12:08:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'type', 'Facts, short and long', 'Type short facts on subjects from space to language, each checked against a source. Long facts run a few sentences and name their source.', 'live', '["typing-test","library"]', 'release-604', 0, '2026-12-22T12:09:00.000Z', '2026-12-22T12:09:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Facts, short and long'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-22T12:09:00.000Z' FROM board_posts
  WHERE title = 'Facts, short and long' AND created_at = '2026-12-22T12:09:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'type', 'Themed word lists in more languages', 'The themed lists come in Italian, Portuguese, Dutch, Polish, Russian, Turkish, and Indonesian too, wherever enough of the names are known. Each theme has one page, and the language you choose there is kept for the next theme you open.', 'live', '["typing-test","languages"]', 'release-614', 0, '2026-12-22T12:10:00.000Z', '2026-12-22T12:10:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Themed word lists in more languages'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-22T12:10:00.000Z' FROM board_posts
  WHERE title = 'Themed word lists in more languages' AND created_at = '2026-12-22T12:10:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'The release you are using', 'The last line of every page gives the number of the release you are using. Press it to read what changed in What''s new. The contact form sends the number with your message.', 'live', '["help"]', 'release-617', 0, '2026-12-22T12:11:00.000Z', '2026-12-22T12:11:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('The release you are using'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-22T12:11:00.000Z' FROM board_posts
  WHERE title = 'The release you are using' AND created_at = '2026-12-22T12:11:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'type', 'Long facts on more subjects', 'The long facts now on the site are about space. More subjects will follow, each fact checked against a source that it names.', 'planned', '["typing-test","library"]', NULL, 0, '2026-12-22T12:12:00.000Z', '2026-12-22T12:12:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Long facts on more subjects'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'planned', NULL, '2026-12-22T12:12:00.000Z' FROM board_posts
  WHERE title = 'Long facts on more subjects' AND created_at = '2026-12-22T12:12:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'type', 'More quotes from the library', 'More quotes found in the library''s own books and authors, starting with the short stories and the translated works.', 'planned', '["library"]', NULL, 0, '2026-12-22T12:13:00.000Z', '2026-12-22T12:13:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('More quotes from the library'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'planned', NULL, '2026-12-22T12:13:00.000Z' FROM board_posts
  WHERE title = 'More quotes from the library' AND created_at = '2026-12-22T12:13:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Only the dialogue of a book', 'Type only the spoken parts of a book or a short story, in order, chapter by chapter, and have them count toward your place in it.', 'planned', '["library"]', NULL, 0, '2026-12-22T12:14:00.000Z', '2026-12-22T12:14:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Only the dialogue of a book'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'planned', NULL, '2026-12-22T12:14:00.000Z' FROM board_posts
  WHERE title = 'Only the dialogue of a book' AND created_at = '2026-12-22T12:14:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'type', 'Origins of words and phrases', 'Type where a word or a phrase was said to come from, one entry at a time, from Brewer''s Dictionary of Phrase and Fable of 1898. Every entry will be shown as Brewer''s own account, since some of his stories were later disproved.', 'planned', '["typing-test","library"]', NULL, 0, '2026-12-22T12:15:00.000Z', '2026-12-22T12:15:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Origins of words and phrases'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'planned', NULL, '2026-12-22T12:15:00.000Z' FROM board_posts
  WHERE title = 'Origins of words and phrases' AND created_at = '2026-12-22T12:15:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'type', 'Themed word lists on more subjects', 'More themes will join the constellations, the birds of prey, and the rest, starting with the sciences and living things. Each will come in every language where enough of its names are known.', 'planned', '["typing-test","languages"]', NULL, 0, '2026-12-22T12:16:00.000Z', '2026-12-22T12:16:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Themed word lists on more subjects'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'planned', NULL, '2026-12-22T12:16:00.000Z' FROM board_posts
  WHERE title = 'Themed word lists on more subjects' AND created_at = '2026-12-22T12:16:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
INSERT INTO board_posts (board, title, summary, status, labels, changelog, from_sender, created_at, updated_at)
  SELECT 'ideas', 'Your room, back again', 'The room you furnish with things you earn is away while it is being reworked. What you own is kept, and it will be in the room when it returns.', 'planned', '["profiles"]', NULL, 0, '2026-12-22T12:17:00.000Z', '2026-12-22T12:17:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE lower(title) = lower('Your room, back again'));
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'planned', NULL, '2026-12-22T12:17:00.000Z' FROM board_posts
  WHERE title = 'Your room, back again' AND created_at = '2026-12-22T12:17:00.000Z' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id);
