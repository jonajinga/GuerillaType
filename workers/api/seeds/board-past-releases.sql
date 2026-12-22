-- The releases already live, as Live posts (scripts/board-past-releases.mjs; do not edit by hand).
-- Apply once, by hand, in workers/api:
--   npx wrangler d1 execute guerillatype --remote --file=seeds/board-past-releases.sql

-- Posts already on the board, moved to Live.
UPDATE board_posts SET status = 'live', changelog = 'release-91', updated_at = '2026-11-21T12:00:00.000Z' WHERE id = 5 AND status <> 'live';
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-21T12:00:00.000Z' FROM board_posts
  WHERE id = 5 AND changelog = 'release-91' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = 5 AND u.status = 'live');
UPDATE board_posts SET status = 'live', changelog = 'release-92', updated_at = '2026-11-21T12:00:00.000Z' WHERE id = 4 AND status <> 'live';
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-21T12:00:00.000Z' FROM board_posts
  WHERE id = 4 AND changelog = 'release-92' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = 4 AND u.status = 'live');
UPDATE board_posts SET status = 'live', changelog = 'release-93', updated_at = '2026-11-21T12:00:00.000Z' WHERE id = 2 AND status <> 'live';
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-21T12:00:00.000Z' FROM board_posts
  WHERE id = 2 AND changelog = 'release-93' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = 2 AND u.status = 'live');
UPDATE board_posts SET status = 'live', changelog = 'release-94', updated_at = '2026-11-21T12:00:00.000Z' WHERE id = 8 AND status <> 'live';
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-21T12:00:00.000Z' FROM board_posts
  WHERE id = 8 AND changelog = 'release-94' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = 8 AND u.status = 'live');
UPDATE board_posts SET status = 'live', changelog = 'release-94', updated_at = '2026-11-21T12:00:00.000Z' WHERE id = 9 AND status <> 'live';
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-21T12:00:00.000Z' FROM board_posts
  WHERE id = 9 AND changelog = 'release-94' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = 9 AND u.status = 'live');
UPDATE board_posts SET status = 'live', changelog = 'release-94', updated_at = '2026-11-21T12:00:00.000Z' WHERE id = 10 AND status <> 'live';
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-21T12:00:00.000Z' FROM board_posts
  WHERE id = 10 AND changelog = 'release-94' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = 10 AND u.status = 'live');
UPDATE board_posts SET status = 'live', changelog = 'release-94', updated_at = '2026-11-21T12:00:00.000Z' WHERE id = 11 AND status <> 'live';
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-21T12:00:00.000Z' FROM board_posts
  WHERE id = 11 AND changelog = 'release-94' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = 11 AND u.status = 'live');
UPDATE board_posts SET status = 'live', changelog = 'release-99', updated_at = '2026-11-21T12:00:00.000Z' WHERE id = 6 AND status <> 'live';
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-21T12:00:00.000Z' FROM board_posts
  WHERE id = 6 AND changelog = 'release-99' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = 6 AND u.status = 'live');

-- 392 new posts, one feature each, oldest first.
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'problems', 'Resuming keeps what you typed', 'Going back to a text you left part way keeps what you had already typed on the page.', 'live', '["typing-test","help"]', NULL, NULL, 'release-1', 0, NULL, NULL, '2026-11-12T12:00:00.000Z', '2026-11-12T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-1' AND title = 'Resuming keeps what you typed');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-12T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-1' AND title = 'Resuming keeps what you typed' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Accuracy you can trust', 'Stats stopped showing a best accuracy, which read 100% for good after one perfect run, and showed your average over your last 30 counted runs instead. An Accuracy section in Stats: clean runs, errors per 1,000 keys, and how accurate you are when you type faster than usual.', 'live', '["stats"]', NULL, NULL, 'release-2', 0, NULL, NULL, '2026-11-12T12:00:00.000Z', '2026-11-12T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-2' AND title = 'Accuracy you can trust');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-12T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-2' AND title = 'Accuracy you can trust' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Totals in Stats', 'A Totals section in Stats: characters typed, time typed, runs started, runs finished and restarts.', 'live', '["stats"]', NULL, NULL, 'release-2', 0, NULL, NULL, '2026-11-12T12:00:00.000Z', '2026-11-12T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-2' AND title = 'Totals in Stats');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-12T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-2' AND title = 'Totals in Stats' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Letter practice', 'Letter practice, a new kind of practice in the mode bar. It started you on six letters and unlocked the next as each one reached your target speed and accuracy, with words made from the letters you had.', 'live', '["lessons","look-and-sound","library","help"]', NULL, NULL, 'release-3', 0, NULL, NULL, '2026-11-12T12:00:00.000Z', '2026-11-12T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-3' AND title = 'Letter practice');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-12T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-3' AND title = 'Letter practice' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Music that plays on from page to page', 'Background sound plays on from page to page, from the same second, with a short fade.', 'live', '["lessons","look-and-sound","library","help"]', NULL, NULL, 'release-3', 0, NULL, NULL, '2026-11-12T12:00:00.000Z', '2026-11-12T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-3' AND title = 'Music that plays on from page to page');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-12T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-3' AND title = 'Music that plays on from page to page' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'A typed word before anything is deleted', 'Anything deleted for good asks you to type a word first, such as delete or clear, matching the button. The button waits until the word matches. Deleting a filter preset in the run history asks first. It used to go at once. Reset letter progress says what starts again.', 'live', '["settings","sharing"]', NULL, NULL, 'release-5', 0, NULL, NULL, '2026-11-12T12:00:00.000Z', '2026-11-12T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-5' AND title = 'A typed word before anything is deleted');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-12T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-5' AND title = 'A typed word before anything is deleted' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Text message on the share sheet', 'The share sheet gained Text message.', 'live', '["settings","sharing"]', NULL, NULL, 'release-5', 0, NULL, NULL, '2026-11-12T12:00:00.000Z', '2026-11-12T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-5' AND title = 'Text message on the share sheet');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-12T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-5' AND title = 'Text message on the share sheet' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'People online', 'The home page can show how many people are on the site, in one quiet line above the links at the foot of the page. It stays hidden while fewer than five are.', 'live', '["typing-test"]', NULL, NULL, 'release-6', 0, NULL, NULL, '2026-11-12T12:00:00.000Z', '2026-11-12T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-6' AND title = 'People online');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-12T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-6' AND title = 'People online' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'More typing fonts', 'Many more typing fonts, grouped under headings, with a box that narrows the list as you type. Among them are fonts made to be easy to read, such as OpenDyslexic and Atkinson Hyperlegible Next.', 'live', '["look-and-sound","settings","accessibility"]', NULL, NULL, 'release-7', 0, NULL, NULL, '2026-11-12T12:00:00.000Z', '2026-11-12T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-7' AND title = 'More typing fonts');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-12T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-7' AND title = 'More typing fonts' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Your own font file', 'Your font file: choose a WOFF2, WOFF, TTF or OTF file and type in it. It stays in this browser.', 'live', '["look-and-sound","settings","accessibility"]', NULL, NULL, 'release-7', 0, NULL, NULL, '2026-11-12T12:00:00.000Z', '2026-11-12T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-7' AND title = 'Your own font file');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-12T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-7' AND title = 'Your own font file' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Text layout', 'Text layout, for the text you type and the reader: justify, paragraph indent, line height, paragraph spacing and letter spacing.', 'live', '["look-and-sound","settings","accessibility"]', NULL, NULL, 'release-7', 0, NULL, NULL, '2026-11-12T12:00:00.000Z', '2026-11-12T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-7' AND title = 'Text layout');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-12T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-7' AND title = 'Text layout' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Reading and typing times', 'Texts showed how long they take to read and to type, at your recent speed once you have a few runs.', 'live', '["library","settings"]', NULL, NULL, 'release-8', 0, NULL, NULL, '2026-11-12T12:00:00.000Z', '2026-11-12T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-8' AND title = 'Reading and typing times');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-12T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-8' AND title = 'Reading and typing times' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'A daily goal', 'A daily goal, in Settings under After a run: minutes of typing, words typed or runs finished. It is off until you choose one.', 'live', '["library","settings"]', NULL, NULL, 'release-8', 0, NULL, NULL, '2026-11-12T12:00:00.000Z', '2026-11-12T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-8' AND title = 'A daily goal');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-12T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-8' AND title = 'A daily goal' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Larger covers', 'A book''s or a story''s cover, and a fable''s picture, open larger with a click, with the artist and the license.', 'live', '["library","settings"]', NULL, NULL, 'release-8', 0, NULL, NULL, '2026-11-12T12:00:00.000Z', '2026-11-12T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-8' AND title = 'Larger covers');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-12T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-8' AND title = 'Larger covers' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Search quotes', 'Search quotes, the magnifying glass in a quote test, finds a quote by its words, its author, its work or its year, and starts it at once.', 'live', '["typing-test","your-texts","library"]', NULL, NULL, 'release-9', 0, NULL, NULL, '2026-11-12T12:00:00.000Z', '2026-11-12T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-9' AND title = 'Search quotes');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-12T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-9' AND title = 'Search quotes' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Repeat quotes', 'Repeat quotes, in Settings: a restart in the middle of a quote brings the same quote back. It is off until you turn it on.', 'live', '["typing-test","your-texts","library"]', NULL, NULL, 'release-9', 0, NULL, NULL, '2026-11-12T12:00:00.000Z', '2026-11-12T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-9' AND title = 'Repeat quotes');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-12T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-9' AND title = 'Repeat quotes' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Your own word lists', 'Your word lists, under Your texts: your own words or phrases, typed in a time or word test like any word list.', 'live', '["typing-test","your-texts","library"]', NULL, NULL, 'release-9', 0, NULL, NULL, '2026-11-12T12:00:00.000Z', '2026-11-12T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-9' AND title = 'Your own word lists');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-12T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-9' AND title = 'Your own word lists' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Authors', 'A new page, Authors, lists everyone with two texts or more here, each with their books, stories, poems and speeches.', 'live', '["library"]', NULL, NULL, 'release-10', 0, NULL, NULL, '2026-11-12T12:00:00.000Z', '2026-11-12T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-10' AND title = 'Authors');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-12T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-10' AND title = 'Authors' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Links to where a text comes from', 'An author''s name is a link to their entry wherever it shows, and a quote''s or a poem''s source is a link to the work when the work is here. Following one of those links in the middle of a run pauses the run first.', 'live', '["library"]', NULL, NULL, 'release-10', 0, NULL, NULL, '2026-11-12T12:00:00.000Z', '2026-11-12T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-10' AND title = 'Links to where a text comes from');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-12T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-10' AND title = 'Links to where a text comes from' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'A Privacy group in Settings', 'Settings gained a Privacy group, with Count my visits. Turn it off and this browser stops counting your visits.', 'live', '["settings","typing-test","look-and-sound"]', NULL, NULL, 'release-11', 0, NULL, NULL, '2026-11-12T12:00:00.000Z', '2026-11-12T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-11' AND title = 'A Privacy group in Settings');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-12T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-11' AND title = 'A Privacy group in Settings' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'More settings', 'Delete on error gained Letter and the one before. New settings included Ignore a space before a word, Lock words typed right, Hide extra letters and Flash the timer. A background picture can be fitted Cover, Contain or Stretch, and the error sounds gained Drop. Every new setting started as the site was before it, so nothing changed until you chose.', 'live', '["settings","typing-test","look-and-sound"]', NULL, NULL, 'release-11', 0, NULL, NULL, '2026-11-12T12:00:00.000Z', '2026-11-12T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-11' AND title = 'More settings');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-12T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-11' AND title = 'More settings' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Spoken words', 'Spoken words, in Settings under Accessibility: your browser reads the text aloud as you type, in a voice on your device. It is off until you turn it on. It can say each word, each key and the finger that types it, or each sentence before you type it, in the voice, speed and volume you choose. With Spoken words on, a screen reader is told only when a test starts and ends, so two voices never talk at once.', 'live', '["accessibility","settings"]', NULL, NULL, 'release-12', 0, NULL, NULL, '2026-11-12T12:00:00.000Z', '2026-11-12T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-12' AND title = 'Spoken words');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-12T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-12' AND title = 'Spoken words' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Slovenian, Albanian and Bosnian', 'Three more languages: Slovenian, Albanian and Bosnian.', 'live', '["languages"]', NULL, NULL, 'release-13', 0, NULL, NULL, '2026-11-12T12:00:00.000Z', '2026-11-12T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-13' AND title = 'Slovenian, Albanian and Bosnian');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-12T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-13' AND title = 'Slovenian, Albanian and Bosnian' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'More keyboard layouts', 'More keyboard layouts, among them US International, Canadian French, Swiss German, Turkish F, Colemak-DH for ISO boards, BÉPO and Neo.', 'live', '["languages"]', NULL, NULL, 'release-13', 0, NULL, NULL, '2026-11-12T12:00:00.000Z', '2026-11-12T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-13' AND title = 'More keyboard layouts');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-12T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-13' AND title = 'More keyboard layouts' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'A layout for the on-screen keyboard', 'Layout the keyboard draws, in Settings, shows another layout on the on-screen keyboard than the one you type on.', 'live', '["languages"]', NULL, NULL, 'release-13', 0, NULL, NULL, '2026-11-12T12:00:00.000Z', '2026-11-12T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-13' AND title = 'A layout for the on-screen keyboard');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-12T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-13' AND title = 'A layout for the on-screen keyboard' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Three more keyboard shapes', 'Three more keyboard shapes: Alice, and steno in staggered rows or in straight columns.', 'live', '["languages"]', NULL, NULL, 'release-13', 0, NULL, NULL, '2026-11-12T12:00:00.000Z', '2026-11-12T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-13' AND title = 'Three more keyboard shapes');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-12T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-13' AND title = 'Three more keyboard shapes' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Similar books', 'Under each book, up to six similar books, each with the reason that counted most. Stories and speeches list similar ones too.', 'live', '["library"]', NULL, NULL, 'release-14', 0, NULL, NULL, '2026-11-13T12:00:00.000Z', '2026-11-13T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-14' AND title = 'Similar books');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-13T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-14' AND title = 'Similar books' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Recommended for you', 'Recommended for you, at the top of the library: books like the ones you typed in or read, worked out in your browser.', 'live', '["library"]', NULL, NULL, 'release-14', 0, NULL, NULL, '2026-11-13T12:00:00.000Z', '2026-11-13T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-14' AND title = 'Recommended for you');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-13T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-14' AND title = 'Recommended for you' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Book passages as very long quotes', 'A fifth quote length, very long: passages of 400 to 2,000 characters from the books, stories and speeches here, each chosen to read well on its own. Each names the work it comes from.', 'live', '["library","typing-test"]', NULL, NULL, 'release-15', 0, NULL, NULL, '2026-11-13T12:00:00.000Z', '2026-11-13T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-15' AND title = 'Book passages as very long quotes');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-13T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-15' AND title = 'Book passages as very long quotes' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'More modifiers', 'More test modifiers: text that moves (each behind a warning, and still when your device asks for less motion), words said aloud, mirrored keys, no spaces, and new word sources such as Morse code, binary and poems.', 'live', '["typing-test","settings"]', NULL, NULL, 'release-16', 0, NULL, NULL, '2026-11-13T12:00:00.000Z', '2026-11-13T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-16' AND title = 'More modifiers');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-13T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-16' AND title = 'More modifiers' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'No restart', 'No restart turns off the restart keys during a run.', 'live', '["typing-test","settings"]', NULL, NULL, 'release-16', 0, NULL, NULL, '2026-11-13T12:00:00.000Z', '2026-11-13T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-16' AND title = 'No restart');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-13T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-16' AND title = 'No restart' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Teasing remarks', 'Teasing remarks, in Settings under After a run: a short joke about the run under the numbers. It teases the run, never you, and is off until you turn it on.', 'live', '["typing-test","settings"]', NULL, NULL, 'release-16', 0, NULL, NULL, '2026-11-13T12:00:00.000Z', '2026-11-13T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-16' AND title = 'Teasing remarks');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-13T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-16' AND title = 'Teasing remarks' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'The hand guide', 'In the lessons that teach where the keys are, two hands under the text light the finger that types the next key. If your device asks for less motion, the finger is lit where it rests. Settings, under Keyboard, chooses where the hand guide shows: the first lessons, every test, or nowhere.', 'live', '["lessons","accessibility"]', NULL, NULL, 'release-17', 0, NULL, NULL, '2026-11-13T12:00:00.000Z', '2026-11-13T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-17' AND title = 'The hand guide');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-13T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-17' AND title = 'The hand guide' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'A goal for the month', 'The challenges page has a goal for the month, the same for everyone, in words, hours or days of practice. New achievements for meeting the month''s goal and for each tier of the year.', 'live', '["lessons","stats"]', NULL, NULL, 'release-18', 0, NULL, NULL, '2026-11-13T12:00:00.000Z', '2026-11-13T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-18' AND title = 'A goal for the month');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-13T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-18' AND title = 'A goal for the month' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Ladders for the year', 'Three ladders for the year: words typed, hours typed and days practiced. Stats shows the same under This year.', 'live', '["lessons","stats"]', NULL, NULL, 'release-18', 0, NULL, NULL, '2026-11-13T12:00:00.000Z', '2026-11-13T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-18' AND title = 'Ladders for the year');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-13T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-18' AND title = 'Ladders for the year' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'The text of the year', 'The text of the year: one passage, the same for everyone all year, with your best run of it kept.', 'live', '["lessons","stats"]', NULL, NULL, 'release-18', 0, NULL, NULL, '2026-11-13T12:00:00.000Z', '2026-11-13T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-18' AND title = 'The text of the year');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-13T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-18' AND title = 'The text of the year' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'This month, in Stats', 'Stats opened with This month: average speed and accuracy, time typed, words typed and days practiced, each beside last month''s.', 'live', '["stats","settings"]', NULL, NULL, 'release-20', 0, NULL, NULL, '2026-11-13T12:00:00.000Z', '2026-11-13T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-20' AND title = 'This month, in Stats');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-13T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-20' AND title = 'This month, in Stats' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Progress over time', 'Progress over time drew the average speed of each day, week or month, with a ring where a test set a personal best.', 'live', '["stats","settings"]', NULL, NULL, 'release-20', 0, NULL, NULL, '2026-11-13T12:00:00.000Z', '2026-11-13T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-20' AND title = 'Progress over time');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-13T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-20' AND title = 'Progress over time' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Timeline of records', 'Timeline of records listed each new personal best and each achievement, newest first.', 'live', '["stats","settings"]', NULL, NULL, 'release-20', 0, NULL, NULL, '2026-11-13T12:00:00.000Z', '2026-11-13T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-20' AND title = 'Timeline of records');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-13T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-20' AND title = 'Timeline of records' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Summary in words', 'Summary in words, in Settings under After a run, adds a few plain sentences about your month. It is off until you turn it on.', 'live', '["stats","settings"]', NULL, NULL, 'release-20', 0, NULL, NULL, '2026-11-13T12:00:00.000Z', '2026-11-13T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-20' AND title = 'Summary in words');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-13T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-20' AND title = 'Summary in words' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'A Sound panel in the header', 'The header gained a Sound panel: the key sound, the error sound and the background sound, each with its volume.', 'live', '["look-and-sound"]', NULL, NULL, 'release-21', 0, NULL, NULL, '2026-11-13T12:00:00.000Z', '2026-11-13T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-21' AND title = 'A Sound panel in the header');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-13T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-21' AND title = 'A Sound panel in the header' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'A Theme panel in the header', 'The theme button opened a Theme panel: light or dark, Follow my system, favorites and recent themes first, and a search of every theme.', 'live', '["look-and-sound"]', NULL, NULL, 'release-21', 0, NULL, NULL, '2026-11-13T12:00:00.000Z', '2026-11-13T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-21' AND title = 'A Theme panel in the header');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-13T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-21' AND title = 'A Theme panel in the header' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Training on the lessons page', 'The lessons page offers two ways to learn: Course, the lessons in order, and Training, which builds each lesson from your own letters. Training draws your keyboard, with the focus letter outlined, how sure you are of each unlocked letter, and the locked letters hatched. A training lesson lasts about 45 seconds at your own speed. Lesson length, in Settings, makes it 30 seconds to two minutes. After each lesson the card says which letters gained confidence, and Next lesson starts the next one at once.', 'live', '["lessons"]', NULL, NULL, 'release-24', 0, NULL, NULL, '2026-11-13T12:00:00.000Z', '2026-11-13T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-24' AND title = 'Training on the lessons page');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-13T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-24' AND title = 'Training on the lessons page' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Endurance', 'A new page, Endurance, under Practice: runs of 5 minutes to 24 hours, or until you stop. Breaks are welcome, as long as you need. Paused time never counts, and a saved run waits seven days. Each minute of typing gives a split, and the card shows each minute as a bar and says whether your second half was faster. The run saves itself every few seconds, so after a reload Resume goes on from the same character.', 'live', '["typing-test"]', NULL, NULL, 'release-25', 0, NULL, NULL, '2026-11-13T12:00:00.000Z', '2026-11-13T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-25' AND title = 'Endurance');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-13T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-25' AND title = 'Endurance' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Dictation', 'A new page, Dictation, under Practice: a voice on your device reads a quote or a list of words aloud, a part at a time, and you type what you hear. Say it again repeats the part, and Show the word shows the word you are on. Punctuation and capitals are passed over unless you choose to type them, since a voice says neither. The card shows the whole text, with each word that had a mistake underlined.', 'live', '["typing-test"]', NULL, NULL, 'release-26', 0, NULL, NULL, '2026-11-13T12:00:00.000Z', '2026-11-13T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-26' AND title = 'Dictation');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-13T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-26' AND title = 'Dictation' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'First lines and last lines', 'First lines and Last lines came to the Library: the first sentence of each book and the last, with search and filters. A line opens the paragraph it belongs to, ready to type.', 'live', '["library"]', NULL, NULL, 'release-27', 0, NULL, NULL, '2026-11-13T12:00:00.000Z', '2026-11-13T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-27' AND title = 'First lines and last lines');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-13T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-27' AND title = 'First lines and last lines' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Daily picks', 'Today''s picks appeared under the test on the home page: a book, a passage, a fact and a speech, the same for everyone, changing at midnight UTC.', 'live', '["library"]', NULL, NULL, 'release-27', 0, NULL, NULL, '2026-11-13T12:00:00.000Z', '2026-11-13T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-27' AND title = 'Daily picks');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-13T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-27' AND title = 'Daily picks' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'problems', 'Two sentences put right', 'A line in Stats, under Personal bests, had two links run together, and a line in Settings said "unlocks" for "unlock". Both read as they should.', 'live', '["stats","settings"]', NULL, NULL, 'two-sentences', 0, NULL, NULL, '2026-11-13T12:00:00.000Z', '2026-11-13T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'two-sentences' AND title = 'Two sentences put right');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-13T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'two-sentences' AND title = 'Two sentences put right' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Larger things to press', 'Every button answers a press over at least 44 px, on a computer as on a phone. On Lessons, Drills and Challenges, a press anywhere on a row starts it. Switches are one size everywhere. Off is an outline and on is filled, so the two differ by more than a color.', 'live', '["accessibility"]', NULL, NULL, 'larger-targets', 0, NULL, NULL, '2026-11-13T12:00:00.000Z', '2026-11-13T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'larger-targets' AND title = 'Larger things to press');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-13T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'larger-targets' AND title = 'Larger things to press' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'No text under 12 px', 'No text is set under 12 px.', 'live', '["accessibility"]', NULL, NULL, 'larger-targets', 0, NULL, NULL, '2026-11-13T12:00:00.000Z', '2026-11-13T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'larger-targets' AND title = 'No text under 12 px');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-13T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'larger-targets' AND title = 'No text under 12 px' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'A quieter site', 'On a phone, the bottom bar gained a tab for each section, and the menu moved to the top right of the header. A Sound switch turns every sound off and back on, and keeps the sounds you chose. Settings became a short list of groups. A changed setting has a dot before its name, and Show only changed lists them, each with Reset. Seven settings got plainer names, such as Backspace for Confidence mode, and Search still finds them by the old ones. The bar above the test became one line: the modes, the lengths and one Options button. The results card leads with your speed, accuracy and time, then the chart, three buttons and More. Stats opens on a short summary, with the rest one level down in reports.', 'live', '["typing-test","settings","stats","look-and-sound"]', NULL, NULL, 'quieter-site', 0, NULL, NULL, '2026-11-14T12:00:00.000Z', '2026-11-14T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'quieter-site' AND title = 'A quieter site');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-14T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'quieter-site' AND title = 'A quieter site' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Every page brought to the same quiet', 'A book, a story or a speech opens on its text, with the cover beside the title. Press the cover for its details. The reader became quieter: Type this and More at the top, with the chapters, Highlights and notes, and Zen in More. Every list began with one line: search, Filters and Random. A row opens its text ready to type. Today''s picks got a page of their own, at the top of the Library, and the home page became just the typing test. The games open on their modes and Start, each mode with your personal best in it. A replay shows only the words you reached.', 'live', '["library","typing-test","games","sharing"]', NULL, NULL, 'quiet-sweep', 0, NULL, NULL, '2026-11-14T12:00:00.000Z', '2026-11-14T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'quiet-sweep' AND title = 'Every page brought to the same quiet');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-14T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'quiet-sweep' AND title = 'Every page brought to the same quiet' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Favorites and ratings for poems, idioms and parables', 'You can favorite and rate a poem, an idiom or a parable.', 'live', '["library","typing-test","games","sharing"]', NULL, NULL, 'quiet-sweep', 0, NULL, NULL, '2026-11-14T12:00:00.000Z', '2026-11-14T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'quiet-sweep' AND title = 'Favorites and ratings for poems, idioms and parables');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-14T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'quiet-sweep' AND title = 'Favorites and ratings for poems, idioms and parables' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Right to left', 'Arabic, Hebrew, Persian and Urdu, with their word lists and keyboard layouts. Their tests run right to left: the words start at the right and the cursor moves left. With Punctuation and Numbers on, these languages get their own marks, and Persian its own digits. A replay plays right-to-left text in its own direction. On a phone, the letters on the on-screen keyboard are larger.', 'live', '["languages"]', NULL, NULL, 'release-29', 0, NULL, NULL, '2026-11-14T12:00:00.000Z', '2026-11-14T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-29' AND title = 'Right to left');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-14T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-29' AND title = 'Right to left' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'problems', 'Training''s keyboard map stays still', 'On Training, the keyboard map no longer jumps down while your letters load.', 'live', '["lessons","library","sharing"]', NULL, NULL, 'small-fixes-november-14', 0, NULL, NULL, '2026-11-14T12:00:00.000Z', '2026-11-14T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'small-fixes-november-14' AND title = 'Training''s keyboard map stays still');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-14T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'small-fixes-november-14' AND title = 'Training''s keyboard map stays still' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'problems', 'A book''s way back clear of Pause', 'On a narrow phone, a book''s way back no longer sits under Pause during a run.', 'live', '["lessons","library","sharing"]', NULL, NULL, 'small-fixes-november-14', 0, NULL, NULL, '2026-11-14T12:00:00.000Z', '2026-11-14T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'small-fixes-november-14' AND title = 'A book''s way back clear of Pause');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-14T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'small-fixes-november-14' AND title = 'A book''s way back clear of Pause' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'problems', 'Focus comes back to More after Share', 'After Share in the results card''s More, closing the sheet brings the keyboard back to More.', 'live', '["lessons","library","sharing"]', NULL, NULL, 'small-fixes-november-14', 0, NULL, NULL, '2026-11-14T12:00:00.000Z', '2026-11-14T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'small-fixes-november-14' AND title = 'Focus comes back to More after Share');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-14T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'small-fixes-november-14' AND title = 'Focus comes back to More after Share' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Typing times on the lists of poems and parables', 'The lists of poems and parables show how long each one takes to type, as the lists of books, stories and speeches do.', 'live', '["lessons","library","sharing"]', NULL, NULL, 'small-fixes-november-14', 0, NULL, NULL, '2026-11-14T12:00:00.000Z', '2026-11-14T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'small-fixes-november-14' AND title = 'Typing times on the lists of poems and parables');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-14T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'small-fixes-november-14' AND title = 'Typing times on the lists of poems and parables' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Errors, in Stats', 'Errors ranks the kinds of mistake you make, such as a key beside the right one or two letters swapped, and compares the first half of a run with the second.', 'live', '["stats"]', NULL, NULL, 'release-30', 0, NULL, NULL, '2026-11-14T12:00:00.000Z', '2026-11-14T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-30' AND title = 'Errors, in Stats');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-14T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-30' AND title = 'Errors, in Stats' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Habits, in Stats', 'Habits shows your speed by hour and by day, and how it changes through a sitting.', 'live', '["stats"]', NULL, NULL, 'release-30', 0, NULL, NULL, '2026-11-14T12:00:00.000Z', '2026-11-14T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-30' AND title = 'Habits, in Stats');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-14T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-30' AND title = 'Habits, in Stats' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'By kind of typing, in Stats', 'By kind of typing shows your runs, speed and accuracy by mode, by text, and by language and layout.', 'live', '["stats"]', NULL, NULL, 'release-30', 0, NULL, NULL, '2026-11-14T12:00:00.000Z', '2026-11-14T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-30' AND title = 'By kind of typing, in Stats');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-14T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-30' AND title = 'By kind of typing, in Stats' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Library, in Stats', 'Library counts the books, stories and poems you typed to the end, and the time you spent on them.', 'live', '["stats"]', NULL, NULL, 'release-30', 0, NULL, NULL, '2026-11-14T12:00:00.000Z', '2026-11-14T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-30' AND title = 'Library, in Stats');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-14T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-30' AND title = 'Library, in Stats' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Training on every keyboard layout', 'Training works on every keyboard layout. If your word list is in a language your layout cannot type, Training uses the layout''s own language, and says so. Letters unlock from the home row outward, and a letter your layout has no key for is left out. Once every letter is unlocked, Training goes on through capitals, punctuation, numbers and symbols, one key at a time. Any stage can be switched off in Settings. The strip of letters under the text wraps, so long alphabets fit on a phone.', 'live', '["lessons","languages"]', NULL, NULL, 'release-32', 0, NULL, NULL, '2026-11-14T12:00:00.000Z', '2026-11-14T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-32' AND title = 'Training on every keyboard layout');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-14T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-32' AND title = 'Training on every keyboard layout' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Shelves', 'Shelves, in the Library: books, stories, speeches, songs and poems gathered by theme, by length and by period. Each shelf is a list with search, filters and Random.', 'live', '["library"]', NULL, NULL, 'release-34', 0, NULL, NULL, '2026-11-14T12:00:00.000Z', '2026-11-14T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-34' AND title = 'Shelves');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-14T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-34' AND title = 'Shelves' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Endurance analysis', 'After a long run, the results card shows how much your speed fell from the start to the end, or rose, with a bar for each minute and the five keys that slowed most. Stats has an Endurance report: your best speed held for 1, 5, 10, 20, 30 and 60 minutes, and your long runs.', 'live', '["stats","typing-test"]', NULL, NULL, 'release-33', 0, NULL, NULL, '2026-11-14T12:00:00.000Z', '2026-11-14T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-33' AND title = 'Endurance analysis');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-14T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-33' AND title = 'Endurance analysis' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'problems', 'Drills on right-to-left layouts', 'A drill of places, such as Home row, on the Arabic, Hebrew, Persian or Urdu layout makes its words in that layout''s language. Before, it took English words those keyboards cannot type.', 'live', '["lessons","languages"]', NULL, NULL, 'fix-rtl-drills', 0, NULL, NULL, '2026-11-15T12:00:00.000Z', '2026-11-15T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'fix-rtl-drills' AND title = 'Drills on right-to-left layouts');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-15T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'fix-rtl-drills' AND title = 'Drills on right-to-left layouts' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Break reminders', 'Break reminder, in Settings under While you type: off, every 10 minutes of typing, or every 25. It starts off. A reminder waits for the end of your run and shows as one row on the results card. Take a break shows five stretches, each in words beside a drawing.', 'live', '["settings","typing-test","lessons","stats"]', NULL, NULL, 'release-40', 0, NULL, NULL, '2026-11-15T12:00:00.000Z', '2026-11-15T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-40' AND title = 'Break reminders');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-15T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-40' AND title = 'Break reminders' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Endurance training', 'The Endurance page has a Training group: a stamina plan of seven steps, from 5 minutes to 60, and 20-minute interval and tempo runs.', 'live', '["settings","typing-test","lessons","stats"]', NULL, NULL, 'release-40', 0, NULL, NULL, '2026-11-15T12:00:00.000Z', '2026-11-15T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-40' AND title = 'Endurance training');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-15T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-40' AND title = 'Endurance training' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'A Training report in Stats', 'Stats has a Training report: how many letters are unlocked, your focus letter, and each day''s confidence. Training says about how many lessons it is to the next letter.', 'live', '["settings","typing-test","lessons","stats"]', NULL, NULL, 'release-40', 0, NULL, NULL, '2026-11-15T12:00:00.000Z', '2026-11-15T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-40' AND title = 'A Training report in Stats');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-15T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-40' AND title = 'A Training report in Stats' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Pictures', 'You can choose a picture: the site''s gorilla with one of ten faces and nine bandanas, or one of the background pictures or book covers. The gorilla''s ink and paper follow your theme; only the bandana keeps its color.', 'live', '["profiles","look-and-sound"]', NULL, NULL, 'release-38', 0, NULL, NULL, '2026-11-15T12:00:00.000Z', '2026-11-15T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-38' AND title = 'Pictures');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-15T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-38' AND title = 'Pictures' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'The mascot', 'The gorilla turns up where a page would otherwise be empty, such as a page not found, and on your first new personal best. It never shows while you type.', 'live', '["profiles","look-and-sound"]', NULL, NULL, 'release-38', 0, NULL, NULL, '2026-11-15T12:00:00.000Z', '2026-11-15T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-38' AND title = 'The mascot');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-15T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-38' AND title = 'The mascot' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Plays', 'Plays to type, from *Hamlet* and *Macbeth* to Wilde, Chekhov and Synge, each a scene or a whole short play. A Collections page lists them, and each play has its own page. A speech is typed with the speaker''s name first, and stage directions in square brackets. The contact form takes a play or a scene as something to type.', 'live', '["library"]', NULL, NULL, 'release-41', 0, NULL, NULL, '2026-11-15T12:00:00.000Z', '2026-11-15T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-41' AND title = 'Plays');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-15T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-41' AND title = 'Plays' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'problems', 'Your collections on a phone', 'A collection on Your collections fits a phone''s screen. A long quote ends in an ellipsis instead of running off the side.', 'live', '["library"]', NULL, NULL, 'fix-collections-phone', 0, NULL, NULL, '2026-11-15T12:00:00.000Z', '2026-11-15T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'fix-collections-phone' AND title = 'Your collections on a phone');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-15T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'fix-collections-phone' AND title = 'Your collections on a phone' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'problems', 'A race compares every word', 'After Type this test on a shared run, the list of where each of you was faster counts every word you both finished. It used to stop at your first mistake left uncorrected.', 'live', '["sharing"]', NULL, NULL, 'fix-race-compares', 0, NULL, NULL, '2026-11-15T12:00:00.000Z', '2026-11-15T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'fix-race-compares' AND title = 'A race compares every word');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-15T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'fix-race-compares' AND title = 'A race compares every word' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Help in place', 'Every information button opens a sheet on the page you are on: the opening paragraph of that part of the guide, More in the guide, and Close. More in the guide opens the guide at that part, and Back brings you to the page again. With scripts off, the button still goes to the guide. Each part of the guide that an information button opens starts with a short paragraph that sums it up.', 'live', '["help"]', NULL, NULL, 'release-41a', 0, NULL, NULL, '2026-11-15T12:00:00.000Z', '2026-11-15T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-41a' AND title = 'Help in place');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-15T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-41a' AND title = 'Help in place' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Your picture on the You button', 'The You button shows your picture, in the tab bar on a phone and in the header on a computer. It is drawn with the page, so it never flashes.', 'live', '["profiles","sharing"]', NULL, NULL, 'release-41b', 0, NULL, NULL, '2026-11-15T12:00:00.000Z', '2026-11-15T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-41b' AND title = 'Your picture on the You button');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-15T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-41b' AND title = 'Your picture on the You button' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Your picture, level and streak on You', 'The top of the You page shows your picture, your level and your streak, once you have them. The picture there opens the picture page.', 'live', '["profiles","sharing"]', NULL, NULL, 'release-41b', 0, NULL, NULL, '2026-11-15T12:00:00.000Z', '2026-11-15T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-41b' AND title = 'Your picture, level and streak on You');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-15T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-41b' AND title = 'Your picture, level and streak on You' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Your picture on a run you share', 'A run you share carries your picture, if you chose one. A shared run that stopped part way shows and compares only what was typed.', 'live', '["profiles","sharing"]', NULL, NULL, 'release-41b', 0, NULL, NULL, '2026-11-15T12:00:00.000Z', '2026-11-15T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-41b' AND title = 'Your picture on a run you share');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-15T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-41b' AND title = 'Your picture on a run you share' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Covers on the shelves', 'A shelf shows each book''s and story''s cover beside its title, as the Library does.', 'live', '["library","lessons","look-and-sound","typing-test"]', NULL, NULL, 'release-41d', 0, NULL, NULL, '2026-11-15T12:00:00.000Z', '2026-11-15T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-41d' AND title = 'Covers on the shelves');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-15T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-41d' AND title = 'Covers on the shelves' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Start lessons, then Next lesson', 'Learn''s lesson button reads Start lessons until you pass a lesson, then Next lesson, and Training has a row of its own.', 'live', '["library","lessons","look-and-sound","typing-test"]', NULL, NULL, 'release-41d', 0, NULL, NULL, '2026-11-15T12:00:00.000Z', '2026-11-15T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-41d' AND title = 'Start lessons, then Next lesson');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-15T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-41d' AND title = 'Start lessons, then Next lesson' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'problems', 'Dropdowns in the theme''s colors', 'Every dropdown shows its whole value, is at least 44 px tall, and opens in the theme''s colors instead of white on a dark theme.', 'live', '["library","lessons","look-and-sound","typing-test"]', NULL, NULL, 'release-41d', 0, NULL, NULL, '2026-11-15T12:00:00.000Z', '2026-11-15T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-41d' AND title = 'Dropdowns in the theme''s colors');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-15T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-41d' AND title = 'Dropdowns in the theme''s colors' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'The tagline under the site''s name', 'On a tablet or a computer, "Power to the typists" sits in small text under the site''s name.', 'live', '["library","lessons","look-and-sound","typing-test"]', NULL, NULL, 'release-41d', 0, NULL, NULL, '2026-11-15T12:00:00.000Z', '2026-11-15T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-41d' AND title = 'The tagline under the site''s name');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-15T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-41d' AND title = 'The tagline under the site''s name' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'The words stay in view while you type', 'A typing page keeps the words in view. Its footer waits for the end of the run.', 'live', '["library","lessons","look-and-sound","typing-test"]', NULL, NULL, 'release-41d', 0, NULL, NULL, '2026-11-15T12:00:00.000Z', '2026-11-15T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-41d' AND title = 'The words stay in view while you type');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-15T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-41d' AND title = 'The words stay in view while you type' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Fewer words about privacy', 'Screens say less about privacy. Where you must act or could lose something, one short sentence says so; everything else is on the privacy page. The privacy page starts with the short list, and each part opens under its heading. A shared run''s page no longer explains what its link carries.', 'live', '["help"]', NULL, NULL, 'release-41a-part-2', 0, NULL, NULL, '2026-11-15T12:00:00.000Z', '2026-11-15T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-41a-part-2' AND title = 'Fewer words about privacy');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-15T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-41a-part-2' AND title = 'Fewer words about privacy' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'What''s new', 'This page, What''s new: every change you would notice, newest first, with filters by label and by New, Better and Fixed. A link to What''s new at the foot of every page and in the guide.', 'live', '["help"]', NULL, NULL, 'release-42', 0, NULL, NULL, '2026-11-15T12:00:00.000Z', '2026-11-15T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-42' AND title = 'What''s new');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-15T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-42' AND title = 'What''s new' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'A feed of What''s new', 'An RSS feed of these entries, so you can follow along without an account.', 'live', '["help"]', NULL, NULL, 'release-42', 0, NULL, NULL, '2026-11-15T12:00:00.000Z', '2026-11-15T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-42' AND title = 'A feed of What''s new');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-15T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-42' AND title = 'A feed of What''s new' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Pinned', 'Pin, in a test''s More menu, keeps what you are typing: a test as you set it up, a lesson, a drill, a challenge, a ranked run, dictation, endurance, or a book at its page. Your pins sit in one row at the top of a test''s Options, and of its sheet on a phone, with the last five things you started after them. You, then Pinned, lists your pins, up to 12, with Move up, Move down and Unpin, and Show recent and Clear recent. A game''s start screen pins the game with its mode, and a list''s Filters pin the list as you filtered it. The presets you saved in Settings are pins now. One opens its test and puts back the settings it saved. A text of yours kept for the lessons says Saved as lesson.', 'live', '["typing-test","profiles","settings","games"]', NULL, NULL, 'release-43', 0, NULL, NULL, '2026-11-15T12:00:00.000Z', '2026-11-15T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-43' AND title = 'Pinned');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-15T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-43' AND title = 'Pinned' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Collections of every kind', 'A collection holds poems, idioms and parables as well as quotes. Your quote collections stay just as they were. Add to collection sits wherever Add to favorites is: on a quote''s results card, and in the More of a poem, an idiom, a parable and the reader. Type in order types a collection one text after another, and each results card offers the next.', 'live', '["library","sharing"]', NULL, NULL, 'release-44', 0, NULL, NULL, '2026-11-15T12:00:00.000Z', '2026-11-15T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-44' AND title = 'Collections of every kind');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-15T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-44' AND title = 'Collections of every kind' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Sharing a collection', 'Share gives a link to a collection under a name the site chose, never yours. Whoever opens it can type it in order, or Save a copy that is theirs to change.', 'live', '["library","sharing"]', NULL, NULL, 'release-44', 0, NULL, NULL, '2026-11-15T12:00:00.000Z', '2026-11-15T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-44' AND title = 'Sharing a collection');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-15T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-44' AND title = 'Sharing a collection' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Shared test links', 'Share this test, under Share on a results card, sends a link to a timed, word or quote test as you set it up, with nothing about you or the run. A test link opens that test with one line above the text and Pin beside it. Your own settings stay as they are. A test of your own text or word list cannot be shared this way, and the page says so.', 'live', '["typing-test","sharing"]', NULL, NULL, 'release-45', 0, NULL, NULL, '2026-11-15T12:00:00.000Z', '2026-11-15T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-45' AND title = 'Shared test links');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-15T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-45' AND title = 'Shared test links' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Messages kept on the site', 'A message you send from the contact page is kept on the site, under You, then Messages, with my reply beside it. You can answer in the same thread. After Send, the page gives your message''s reference, such as M-4821, and Open the message. A message this browser keeps has a private link, which opens it on any device. The contact form no longer asks for a name or an email address.', 'live', '["help","profiles"]', NULL, NULL, 'release-46', 0, NULL, NULL, '2026-11-16T12:00:00.000Z', '2026-11-16T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-46' AND title = 'Messages kept on the site');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-16T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-46' AND title = 'Messages kept on the site' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Reviews and thanks, as soon as they are published', 'A review or a note of thanks shows on its page as soon as I publish it.', 'live', '["help","profiles"]', NULL, NULL, 'release-46', 0, NULL, NULL, '2026-11-16T12:00:00.000Z', '2026-11-16T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-46' AND title = 'Reviews and thanks, as soon as they are published');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-16T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-46' AND title = 'Reviews and thanks, as soon as they are published' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Ideas and problems', 'Ideas and problems, under You, lists the ideas, problems and requests for things to type that I have published, each with its status, its labels and my response. Search the list, or filter it by board, label and status. Each post has its own page with my updates, and a Live post links to its entry here. On the contact page, an idea, a problem or a suggestion can allow me to publish it as you wrote it. A post never shows who sent it. A problem about security or privacy has a box of its own, and it is never published. A message I publish says so in its thread, under You, then Messages, with its status.', 'live', '["help","profiles"]', NULL, NULL, 'release-47', 0, NULL, NULL, '2026-11-16T12:00:00.000Z', '2026-11-16T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-47' AND title = 'Ideas and problems');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-16T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-47' AND title = 'Ideas and problems' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'How many asked for the same thing', 'A post shows how many people asked for the same thing through the contact page, once 10 have. When I merge two posts about the same thing, the old post''s address leads to the one that remains.', 'live', '["help","profiles"]', NULL, NULL, 'release-48', 0, NULL, NULL, '2026-11-16T12:00:00.000Z', '2026-11-16T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-48' AND title = 'How many asked for the same thing');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-16T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-48' AND title = 'How many asked for the same thing' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'A public roadmap', 'The roadmap shows the posts on Ideas and problems that I plan to build, those I am building, and those that went live in the last 60 days. Each opens its post, and one that went live links to its entry here. What''s new, the board and the guide link to the roadmap. When the latest cannot be loaded, the roadmap shows its last copy and says when it was made.', 'live', '["help"]', NULL, NULL, 'release-49', 0, NULL, NULL, '2026-11-16T12:00:00.000Z', '2026-11-16T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-49' AND title = 'A public roadmap');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-16T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-49' AND title = 'A public roadmap' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Similar posts while you write', 'While you write on the contact page about a problem, an idea, a test, something to type or a game, up to five posts on Ideas and problems that may already ask for it show under your words. Your browser finds those posts, so nothing you write leaves it before you press Send. Opening one of those posts keeps what you wrote, for when you come back.', 'live', '["help"]', NULL, NULL, 'release-50', 0, NULL, NULL, '2026-11-16T12:00:00.000Z', '2026-11-16T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-50' AND title = 'Similar posts while you write');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-16T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-50' AND title = 'Similar posts while you write' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'When a planned post is expected', 'A post I plan can say when I expect it, such as "Expected this month." It shows on the post and on the roadmap, and goes once that month has passed.', 'live', '["help"]', NULL, NULL, 'release-50', 0, NULL, NULL, '2026-11-16T12:00:00.000Z', '2026-11-16T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-50' AND title = 'When a planned post is expected');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-16T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-50' AND title = 'When a planned post is expected' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'The daily text for everyone', 'The daily text, the same 50 words for everyone today, is on the Today page, for anyone to type. It sets no personal best, since the same words come back all day.', 'live', '["typing-test","compete"]', NULL, NULL, 'release-59', 0, NULL, NULL, '2026-11-16T12:00:00.000Z', '2026-11-16T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-59' AND title = 'The daily text for everyone');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-16T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-59' AND title = 'The daily text for everyone' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'The whole menu, laid out again', 'Every section''s menu is in named groups of at most five rows, and every page has a row. On a computer, a section''s groups sit side by side, all in view. On a phone, each tab opens its section with every row in its groups. Letter practice and Adaptive practice moved to Learn, in a Training group beside Training. Practice keeps Type a test and Other ways to type. Your picture is a row under You, in Yours, with Pinned and Your collections. The footer is one line of five links: Guide, What''s new, Contact, Privacy and Site map. Terms and License are on the site map and at the foot of the privacy page.', 'live', '["help"]', NULL, NULL, 'release-76', 0, NULL, NULL, '2026-11-16T12:00:00.000Z', '2026-11-16T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-76' AND title = 'The whole menu, laid out again');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-16T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-76' AND title = 'The whole menu, laid out again' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Search keeps up with your typing', 'Search keeps up with your typing, and the search page lists the first 50 results of each kind, with Show all for the rest.', 'live', '["help","compete"]', NULL, NULL, 'small-fixes-november-16', 0, NULL, NULL, '2026-11-16T12:00:00.000Z', '2026-11-16T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'small-fixes-november-16' AND title = 'Search keeps up with your typing');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-16T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'small-fixes-november-16' AND title = 'Search keeps up with your typing' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Settings opens faster', 'Settings is about half the size it was, so it opens sooner, most of all on a phone. Search shows what you typed at every key, as quickly as before.', 'live', '["settings","help"]', NULL, NULL, 'settings-faster', 0, NULL, NULL, '2026-11-16T12:00:00.000Z', '2026-11-16T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'settings-faster' AND title = 'Settings opens faster');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-16T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'settings-faster' AND title = 'Settings opens faster' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Dialogue mode', 'Dialogue, beside Quote in the mode bar and in the Practice menu, gives you a passage of spoken lines from a novel or a short story in the library: an exchange between two people, or a speech with its "said" that tells you who is talking. Choose short, medium, long or any. Each speaker''s turn is a line of its own, typed with the book''s own punctuation, curly quotes and dashes, and the plain keys type them. After the run, Details on the results card names the book or story, its author and its chapter, with a link that opens the reader at the passage. Next passage brings another. A dialogue test keeps a personal best for each length, as a quote does.', 'live', '["typing-test","library"]', NULL, NULL, 'release-82', 0, NULL, NULL, '2026-11-16T12:00:00.000Z', '2026-11-16T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-82' AND title = 'Dialogue mode');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-16T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-82' AND title = 'Dialogue mode' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'A quieter test header', 'On a phone the header names your test in full, such as "Time · 15 s" or "Dialogue · medium", beside the sound button and the menu. On the narrowest phones, if the whole name does not fit, it shows the length alone, such as "120 s", and never cuts a word short. Restart waits until you start typing. Then the test''s name fades, and Restart, Pause and End test take its place until the run ends. On a computer the header and the mode bar fade as you start typing, and nothing on the page moves. One quiet line stays above the text: the time or the words left, Restart, Pause, End test and sound. Move the mouse, tab to the header, or end the run, and everything comes back. The ⋯ menu beside the test is gone. Auto-advance, Tape and Pin are in Options with the rules and the modifiers, and on a phone in the sheet the test''s name opens. A lesson, a drill or a book has Options too. A sound button sits beside Restart. It turns every sound on or off, or plays and pauses your background sound while one is chosen.', 'live', '["typing-test"]', NULL, NULL, 'release-80', 0, NULL, NULL, '2026-11-17T12:00:00.000Z', '2026-11-17T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-80' AND title = 'A quieter test header');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-17T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-80' AND title = 'A quieter test header' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'problems', 'Search never holds up a key', 'Search no longer holds up the second letter you type while it gets ready. Search and its commands keep up with every key, however much you have typed on this device.', 'live', '["help","library"]', NULL, NULL, 'small-fixes-november-17', 0, NULL, NULL, '2026-11-17T12:00:00.000Z', '2026-11-17T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'small-fixes-november-17' AND title = 'Search never holds up a key');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-17T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'small-fixes-november-17' AND title = 'Search never holds up a key' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'problems', 'An empty list says one thing', 'An empty list says one thing, not also that nothing matches its filters.', 'live', '["help","library"]', NULL, NULL, 'small-fixes-november-17', 0, NULL, NULL, '2026-11-17T12:00:00.000Z', '2026-11-17T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'small-fixes-november-17' AND title = 'An empty list says one thing');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-17T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'small-fixes-november-17' AND title = 'An empty list says one thing' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Plays in the Library menu', 'Plays have their own row in Library, under Short texts.', 'live', '["help","library"]', NULL, NULL, 'small-fixes-november-17', 0, NULL, NULL, '2026-11-17T12:00:00.000Z', '2026-11-17T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'small-fixes-november-17' AND title = 'Plays in the Library menu');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-17T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'small-fixes-november-17' AND title = 'Plays in the Library menu' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Dictionary mode', 'Dictionary, after Dialogue in the mode bar and in the Practice menu, gives you one entry of Webster''s dictionary of 1913: the word, its part of speech and its first definition, such as "lucid (adj.): Shining; bright; resplendent." Choose short, medium, long or any, or Today for today''s word, the same for everyone that day. Next word brings another. A word you type under 95% accuracy comes back the next day, then after 3 days and 7 days while you type it well. The schedule is kept in this browser. A dictionary test keeps a personal best for each length, as a quote does.', 'live', '["typing-test","library"]', NULL, NULL, 'release-90', 0, NULL, NULL, '2026-11-17T12:00:00.000Z', '2026-11-17T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-90' AND title = 'Dictionary mode');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-17T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-90' AND title = 'Dictionary mode' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Word lists from Webster''s dictionary', 'Three kinds of English word list from the same dictionary: Uncommon words, Long words of 10 letters or more, and a list for each of nine fields, from Zoology words to Architecture words. English, every word: the words of the site''s English lists and of the same dictionary together, with their plurals and other forms that books print, mostly rare and in alphabetical order rather than by how common they are.', 'live', '["typing-test","library"]', NULL, NULL, 'release-90', 0, NULL, NULL, '2026-11-17T12:00:00.000Z', '2026-11-17T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-90' AND title = 'Word lists from Webster''s dictionary');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-17T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-90' AND title = 'Word lists from Webster''s dictionary' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Cleaner English 20k and 50k', 'English 20k and 50k no longer hold Roman numerals and abbreviations such as "xii", "govt" and "misc". English 20k and 50k leave out some more slurs and crude words.', 'live', '["typing-test","library"]', NULL, NULL, 'release-90', 0, NULL, NULL, '2026-11-17T12:00:00.000Z', '2026-11-17T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-90' AND title = 'Cleaner English 20k and 50k');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-17T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-90' AND title = 'Cleaner English 20k and 50k' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'problems', 'The header during a test on a phone', 'On some phones, a narrow gray strip of the test''s label stayed in the header after the label faded at the first key. The label now fades whole.', 'live', '["typing-test"]', NULL, NULL, 'fix-mode-strip', 0, NULL, NULL, '2026-11-21T12:00:00.000Z', '2026-11-21T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'fix-mode-strip' AND title = 'The header during a test on a phone');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-21T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'fix-mode-strip' AND title = 'The header during a test on a phone' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'problems', 'Share sends the link with the picture', 'Share on a phone sends the picture and the link together. Before, many apps kept the picture and dropped the link. The words that go with a shared run name its test, such as "10 words · English 1k", not just "test".', 'live', '["sharing"]', NULL, NULL, 'release-100', 0, NULL, NULL, '2026-11-21T12:00:00.000Z', '2026-11-21T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-100' AND title = 'Share sends the link with the picture');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-21T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-100' AND title = 'Share sends the link with the picture' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Link previews in the share card''s look', 'A shared run''s link preview looks like the new share card: your speed, large, and an invitation to open the run. It no longer shows a band of accuracy.', 'live', '["sharing"]', NULL, NULL, 'release-101', 0, NULL, NULL, '2026-11-21T12:00:00.000Z', '2026-11-21T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-101' AND title = 'Link previews in the share card''s look');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-21T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-101' AND title = 'Link previews in the share card''s look' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Axes on the share card''s chart', 'The share card''s chart has a speed axis in your unit and a seconds axis, both labeled, with raw speed as a dashed line and a key.', 'live', '["sharing"]', NULL, NULL, 'release-102', 0, NULL, NULL, '2026-11-21T12:00:00.000Z', '2026-11-21T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-102' AND title = 'Axes on the share card''s chart');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-21T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-102' AND title = 'Axes on the share card''s chart' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'problems', 'The cursor stays above the phone''s keyboard', 'On a phone, typing a long text keeps the line you are typing above the keyboard. Before, it could slip behind the keyboard and its bar.', 'live', '["typing-test"]', NULL, NULL, 'release-103', 0, NULL, NULL, '2026-11-21T12:00:00.000Z', '2026-11-21T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-103' AND title = 'The cursor stays above the phone''s keyboard');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-21T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-103' AND title = 'The cursor stays above the phone''s keyboard' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Clearer reset countdowns', 'The leaderboards page shows the Daily''s and the weekly boards'' resets as two clocks, such as "8:07:09", with the time of each reset in your own time under it. Your boards and each board''s page count down as a clock too.', 'live', '["compete"]', NULL, NULL, 'release-104', 0, NULL, NULL, '2026-11-21T12:00:00.000Z', '2026-11-21T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-104' AND title = 'Clearer reset countdowns');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-21T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-104' AND title = 'Clearer reset countdowns' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'problems', 'Dictation reads the first word', 'Dictation says the first word of each part. Before, some browsers cut it off.', 'live', '["typing-test","accessibility"]', NULL, NULL, 'fix-dictation-first-word', 0, NULL, NULL, '2026-11-21T12:00:00.000Z', '2026-11-21T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'fix-dictation-first-word' AND title = 'Dictation reads the first word');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-21T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'fix-dictation-first-word' AND title = 'Dictation reads the first word' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'problems', 'Spoken words start cleanly', 'A word or sentence read aloud no longer loses its first sound when nothing else was being said.', 'live', '["accessibility"]', NULL, NULL, 'release-105', 0, NULL, NULL, '2026-11-21T12:00:00.000Z', '2026-11-21T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-105' AND title = 'Spoken words start cleanly');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-21T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-105' AND title = 'Spoken words start cleanly' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'More fairy tales', 'Forty-four more tales by the Brothers Grimm, in Margaret Hunt''s translation, among them "Little Red Cap," "Briar Rose," "The Elves," "The Golden Goose," and "Mother Holle." Twenty-four more tales by Hans Christian Andersen, among them "The Fir Tree," "Thumbelina," "The Wild Swans," "The Red Shoes," and "The Snow Man." Six stories whose edition set the opening words in capitals now begin in ordinary type, like the rest.', 'live', '["library"]', NULL, NULL, 'release-107', 0, NULL, NULL, '2026-11-21T12:00:00.000Z', '2026-11-21T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-107' AND title = 'More fairy tales');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-21T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-107' AND title = 'More fairy tales' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'All of Shakespeare''s sonnets', 'Shakespeare''s sonnets, all 154 of them, each on its own page in Poetry.', 'live', '["library"]', NULL, NULL, 'release-107', 0, NULL, NULL, '2026-11-21T12:00:00.000Z', '2026-11-21T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-107' AND title = 'All of Shakespeare''s sonnets');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-21T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-107' AND title = 'All of Shakespeare''s sonnets' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'A line for news', 'A short line at the top of the page now and then says what is new or worth a look. Close it, and it stays closed on that device.', 'live', '["help"]', NULL, NULL, 'release-108', 0, NULL, NULL, '2026-11-21T12:00:00.000Z', '2026-11-21T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-108' AND title = 'A line for news');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-21T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-108' AND title = 'A line for news' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Star Shooter', 'Star Shooter, a game on the games page. Words drift in from every side as asteroids. Type one and your ship turns to it and fires, and its last letter shoots it down. A long word comes as a big asteroid, which splits in two when you hit it, each piece carrying part of the word. Three modes. Classic gives you three lives, Sprint 60 seconds, and Survival brings two power-ups: a shield that takes a hit for you, and slow, which halves the asteroids'' speed. Fireworks mark a new personal best, unless your device asks for reduced motion. Clear skies, an achievement for 40 asteroids in one round.', 'live', '["games"]', NULL, NULL, 'release-110', 0, NULL, NULL, '2026-11-21T12:00:00.000Z', '2026-11-21T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-110' AND title = 'Star Shooter');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-21T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-110' AND title = 'Star Shooter' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'More background music', 'More quiet music for the background sound: Into the Mist, Down Time, Still Life, Yet Again, Reminders, Infinite Echoes and Ease into Night. The license page credits each one.', 'live', '["look-and-sound","typing-test"]', NULL, NULL, 'release-111', 0, NULL, NULL, '2026-11-21T12:00:00.000Z', '2026-11-21T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-111' AND title = 'More background music');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-21T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-111' AND title = 'More background music' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'New modifiers', 'Letters in reverse, Shuffled letters and Missing letters change how each word looks, and you type it as it is spelled. Every other word hidden and Blurred words ahead keep the words to come out of sight until you reach them. Breathing text and Wavy letters move the text, under the warning in Motion, and stand still when your device asks for less motion.', 'live', '["look-and-sound","typing-test"]', NULL, NULL, 'release-111', 0, NULL, NULL, '2026-11-21T12:00:00.000Z', '2026-11-21T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-111' AND title = 'New modifiers');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-21T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-111' AND title = 'New modifiers' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'problems', 'Truer answers in the guide', 'Three answers in the guide''s questions now say what is true of the site today.', 'live', '["help","typing-test"]', NULL, NULL, 'small-fixes-november-21', 0, NULL, NULL, '2026-11-21T12:00:00.000Z', '2026-11-21T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'small-fixes-november-21' AND title = 'Truer answers in the guide');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-21T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'small-fixes-november-21' AND title = 'Truer answers in the guide' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Endurance and Dictation open sooner', 'Endurance, the long run and Dictation load a smaller stylesheet, so they open sooner.', 'live', '["help","typing-test"]', NULL, NULL, 'small-fixes-november-21', 0, NULL, NULL, '2026-11-21T12:00:00.000Z', '2026-11-21T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'small-fixes-november-21' AND title = 'Endurance and Dictation open sooner');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-21T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'small-fixes-november-21' AND title = 'Endurance and Dictation open sooner' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Search engines find every list', 'Every page of the shelves, the drills in each language and the long lists can be found by search engines.', 'live', '["help","typing-test"]', NULL, NULL, 'small-fixes-november-21', 0, NULL, NULL, '2026-11-21T12:00:00.000Z', '2026-11-21T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'small-fixes-november-21' AND title = 'Search engines find every list');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-21T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'small-fixes-november-21' AND title = 'Search engines find every list' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'More modes', 'More modes holds short runs with a twist, each with a best of its own. Search for it, or find it on the site map and in the guide.', 'live', '["typing-test","library"]', NULL, NULL, 'release-114', 0, NULL, NULL, '2026-11-21T12:00:00.000Z', '2026-11-21T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-114' AND title = 'More modes');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-21T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-114' AND title = 'More modes' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Proverbs', 'Proverbs: type one of the old English proverbs Thomas Preston gathered in 1880, then see the word he files it under.', 'live', '["typing-test","library"]', NULL, NULL, 'release-114', 0, NULL, NULL, '2026-11-21T12:00:00.000Z', '2026-11-21T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-114' AND title = 'Proverbs');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-21T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-114' AND title = 'Proverbs' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Riddles', 'Riddles, on More modes: read an old riddle and type its answer, which stays hidden until you type it. Then see the riddle in full, with its answer as the book prints it.', 'live', '["typing-test","library"]', NULL, NULL, 'release-115', 0, NULL, NULL, '2026-11-21T12:00:00.000Z', '2026-11-21T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-115' AND title = 'Riddles');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-21T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-115' AND title = 'Riddles' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Numbers and dates in words', 'Numbers and dates, on More modes: see five numbers, years or dates in figures, and type each in words, as American English says them. The guide sets out the rule, from "nineteen oh five" to "March third, nineteen twelve".', 'live', '["typing-test"]', NULL, NULL, 'release-116', 0, NULL, NULL, '2026-11-21T12:00:00.000Z', '2026-11-21T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-116' AND title = 'Numbers and dates in words');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-21T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-116' AND title = 'Numbers and dates in words' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Morse code', 'Morse code, on More modes: read five common words or eight letters in Morse code, hear them as tones, or both, and type their letters. Choose the speed of the tones, from 5 to 20 words a minute.', 'live', '["typing-test","accessibility"]', NULL, NULL, 'release-117', 0, NULL, NULL, '2026-11-21T12:00:00.000Z', '2026-11-21T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-117' AND title = 'Morse code');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-21T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-117' AND title = 'Morse code' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Fill in the blank', 'Fill in the blank, on More modes: a sentence from the quotes with one word missing. Type the whole sentence, the missing word with it.', 'live', '["typing-test","library"]', NULL, NULL, 'release-118', 0, NULL, NULL, '2026-11-21T12:00:00.000Z', '2026-11-21T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-118' AND title = 'Fill in the blank');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-21T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-118' AND title = 'Fill in the blank' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'problems', 'The cursor stays on the page', 'On a long text the page now keeps up with the cursor to the last line, even when there is little page left below the text or something above it changes size.', 'live', '["typing-test"]', NULL, NULL, 'fix-cursor-long-text', 0, NULL, NULL, '2026-11-21T12:00:00.000Z', '2026-11-21T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'fix-cursor-long-text' AND title = 'The cursor stays on the page');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-21T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'fix-cursor-long-text' AND title = 'The cursor stays on the page' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Room for the numbers', 'On a phone, the results card puts your speed on a line of its own, with accuracy and time on the line under it, so the three no longer crowd one another, and on a short phone the card still fits the screen.', 'live', '["typing-test"]', NULL, NULL, 'fix-results-phone', 0, NULL, NULL, '2026-11-22T12:00:00.000Z', '2026-11-22T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'fix-results-phone' AND title = 'Room for the numbers');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-22T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'fix-results-phone' AND title = 'Room for the numbers' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Fireworks on every new best', 'Every new personal best sets off a few seconds of fireworks: a test, an endurance length, a mode or a game. Settings, After a run, has Fireworks on a new best, on until you turn it off. They never come when your device asks for less motion.', 'live', '["typing-test","games"]', NULL, NULL, 'fix-best-fireworks', 0, NULL, NULL, '2026-11-22T12:00:00.000Z', '2026-11-22T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'fix-best-fireworks' AND title = 'Fireworks on every new best');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-22T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'fix-best-fireworks' AND title = 'Fireworks on every new best' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Word Stack', 'Word Stack, a game on the games page. Words fall into a well as blocks and slide from side to side. Type one to hold it where it is and drop it, and each letter falls to the bottom of its own column. A row with a letter in every column clears. A word that lands before you finish it lands as blank cells, and a row with a blank never clears. Two modes. Classic lasts until the well is full, and Sprint lasts two minutes. Full rows, an achievement for 10 rows cleared in one round. Play''s Games list in the menu holds Catch the Word, the four newest games, and All games, which lists every game.', 'live', '["games"]', NULL, NULL, 'release-121', 0, NULL, NULL, '2026-11-22T12:00:00.000Z', '2026-11-22T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-121' AND title = 'Word Stack');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-22T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-121' AND title = 'Word Stack' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Word Snake', 'Word Snake, a game on the games page. The letters of a word lie on a grid. Type the next one and the snake goes to eat it, and a whole word grows the snake. The snake waits for your first letter, and again after a hit. Until you type a letter it goes straight on, and hitting its own body costs one of three lives. Two modes. In Classic the walls cost a life too and the snake speeds up with every word. The other has no walls, so the snake comes back on the far side, and it keeps one speed. Long snake, an achievement for 25 words in one round.', 'live', '["games"]', NULL, NULL, 'release-122', 0, NULL, NULL, '2026-11-22T12:00:00.000Z', '2026-11-22T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-122' AND title = 'Word Snake');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-22T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-122' AND title = 'Word Snake' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Typing Golf', 'Typing Golf, a game on the games page. A round is nine holes, each a proverb or a quote from the library. A hole''s par is its number of characters, and every Backspace is a stroke over par. A wrong key stays in the text, struck through, until you take it out, so every mistake costs a stroke. There is no clock. Two courses. The short one plays proverbs, and the long one quotes of a line or two. A scorecard ends the round, with each hole''s par, your strokes and the result. Clean card, an achievement for all nine holes at par.', 'live', '["games"]', NULL, NULL, 'release-123', 0, NULL, NULL, '2026-11-22T12:00:00.000Z', '2026-11-22T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-123' AND title = 'Typing Golf');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-22T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-123' AND title = 'Typing Golf' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Four lines at a time on a phone', 'On a phone, a quote, a story, a poem, a book or your own text shows four lines at a time and slides up as you type, as a test does, so you never need to scroll. A quote shows only its text: the buttons for the previous quote, the next quote and the quote search are gone from above it. A "/" typed in the first moment of a test, before the page has finished loading, is typed into the test and no longer opens search.', 'live', '["typing-test","library"]', NULL, NULL, 'fix-phone-window', 0, NULL, NULL, '2026-11-22T12:00:00.000Z', '2026-11-22T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'fix-phone-window' AND title = 'Four lines at a time on a phone');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-22T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'fix-phone-window' AND title = 'Four lines at a time on a phone' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Skyline Guard', 'Skyline Guard, a game on the games page. Words fall toward six cities along the ground. Type one and a missile rises from the launcher and bursts it in the sky. The first letter you type picks the word, and no two words in the sky start with the same letter. A word that lands knocks down the city under it. Two modes. Classic lasts until every city is down, and every third wave you clear brings one back. Sprint lasts two minutes, and a city that falls comes back after 10 seconds. The words come in waves, each faster than the last, from the common words of your word list''s language, with the words you have missed in tests among them. Achievements for Skyline Guard, in a group of its own. Word Snake and Word Stack are gone; their addresses lead to the games page. An achievement you earned in either stays yours, and Stats still shows it.', 'live', '["games"]', NULL, NULL, 'release-127', 0, NULL, NULL, '2026-11-22T12:00:00.000Z', '2026-11-22T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-127' AND title = 'Skyline Guard');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-22T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-127' AND title = 'Skyline Guard' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'The test''s choices on one phone screen', 'On a phone, the test''s choices open over the whole screen and fit it with nothing to scroll: the modes, lengths and switches stand in rows of equal buttons, two or more to a row.', 'live', '["typing-test"]', NULL, NULL, 'fix-mode-sheet', 0, NULL, NULL, '2026-11-22T12:00:00.000Z', '2026-11-22T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'fix-mode-sheet' AND title = 'The test''s choices on one phone screen');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-22T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'fix-mode-sheet' AND title = 'The test''s choices on one phone screen' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Settings in short pages', 'Settings is a short list of its groups, each with a line saying what it holds, and it fits a phone''s screen. Each group opens a page of its own. Find a setting, at the top of the list, finds any setting by its name, its choices, what it does, or a name it had before, and opens its page at it. A setting you have changed has Reset beside it on its page, in place of the Show only changed list. Settings opened over a page moves between the list and a group''s page in the same place, and an older link to a setting still opens it on its group''s page.', 'live', '["settings"]', NULL, NULL, 'release-128', 0, NULL, NULL, '2026-11-22T12:00:00.000Z', '2026-11-22T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-128' AND title = 'Settings in short pages');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-22T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-128' AND title = 'Settings in short pages' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Small fixes', 'The guide is no longer in the footer. It is in the menu, under More. In Skyline Guard, a word you finish stays in the air until the shot reaches it, then bursts like a firework, its letters flying apart. On this day names an author of the library born or died on that date, with a book of theirs to open, on the days no speech was given. Take the tour is at the foot of Settings instead of in Learn. At the end of a game the score sits centered under its title, the numbers fill whole rows, and they count up as the card opens, as the numbers on a test''s results card now do too. Learn''s challenges start with one of each kind: a sprint, distance, accuracy, stamina, and no fixing. Shelves sits under Browse in the Library''s menu. With punctuation passed over for you, as in Dictation, accuracy no longer passes 100%: the marks typed for you count toward speed but not toward accuracy.', 'live', '["help","games"]', NULL, NULL, 'small-fixes-november-22', 0, NULL, NULL, '2026-11-22T12:00:00.000Z', '2026-11-22T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'small-fixes-november-22' AND title = 'Small fixes');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-22T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'small-fixes-november-22' AND title = 'Small fixes' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Settings shows its values again', 'Each group on the list of Settings shows its current value at the right, such as your theme, your profile and your keyboard layout, and nothing is written under its name. Show only changed is back, beside the title of Settings. On, it shows only the groups with a setting you have changed, and on a group''s page only those settings, each with its Reset. It stays on as you move between the pages. The rows of the list have the same line between every two of them, in the light and the dark theme.', 'live', '["settings"]', NULL, NULL, 'release-130', 0, NULL, NULL, '2026-11-22T12:00:00.000Z', '2026-11-22T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-130' AND title = 'Settings shows its values again');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-22T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-130' AND title = 'Settings shows its values again' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Quieter book pages', 'Stop part way down a book''s page and Continue brings you back to the very spot. On a phone the four lines now show where you are, not the start of the page you had already typed. A book''s page shows where you stopped, with the part you typed set apart and a short line at the spot. A book''s page shows the cover, the title and the author on three lines, with Continue and Read side by side, the same width. The information button beside a book''s title opens its description, where its Standard Ebooks edition has one. The one beside the author opens a short note on the author, with their books in the library. Read on a book''s page, and on a poem''s, a parable''s or an idiom''s, opens the reader in Zen, the text alone. A paragraph can still be read alone there. The reader''s top row holds the way back and More, and nothing else. Type this book is in More, and More no longer opens the chapter list by itself on a phone. Reading one paragraph at a time, Previous and Next sit under the paragraph. On a phone the way back above a long text is never cut off. Restart paragraph, Skip sentence, Skip paragraph and Options sit under the text, above the daily goal. Read and sound stay in the header. After a run in a book, a story, a speech, an article or a text of yours in parts, the first button says Continue. It goes on from where you stopped, or to the next page when you typed to the end.', 'live', '["library","typing-test"]', NULL, NULL, 'release-132', 0, NULL, NULL, '2026-11-22T12:00:00.000Z', '2026-11-22T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-132' AND title = 'Quieter book pages');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-22T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-132' AND title = 'Quieter book pages' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'A book''s page and an author''s page, simpler', 'A book''s page opens on the book. On a computer the cover is large at the left, and beside it the title, the author and the year, the description, how much you have typed, and Continue and Read, side by side. A book''s description is on its page, not behind a button. A long one shows its first paragraph, and More shows the rest. A thin line under the description shows how much of the book you have typed, and says the page where you stopped. The chapters are a list under the book. The one you are reading says Reading, and choosing one opens it on the page below. On a phone a book''s page is one column: the cover, the title, the author, how far you are, the two buttons, then the description. An author''s page has the way back to Authors above the name, their dates and where they were from on one line, and the note on them in full. An author''s books are shown as covers, each with its year and how much you have typed. An author''s stories, poems, speeches, quotes and other texts each have a heading of their own, and each number is said once. Their first few quotes are on the page, each ready to type. The note on an author with no page of their own is at the foot of their book''s page.', 'live', '["library"]', NULL, NULL, 'release-136', 0, NULL, NULL, '2026-11-22T12:00:00.000Z', '2026-11-22T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-136' AND title = 'A book''s page and an author''s page, simpler');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-22T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-136' AND title = 'A book''s page and an author''s page, simpler' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Three doors on the home page', 'Under the typing test on the home page are three large doors, each one press: Continue your book, Today''s quote, and Next lesson. Continue your book opens the book you typed in last, at the page where you stopped, and shows how much of it you have typed. Until you start one, it opens the Library. Today''s quote names the quote''s author and its length. Next lesson opens the first lesson you have not passed, and goes away once you have passed them all. The daily goal and Take the tour sit in small type under the doors.', 'live', '["typing-test","library","lessons"]', NULL, NULL, 'release-137', 0, NULL, NULL, '2026-11-22T12:00:00.000Z', '2026-11-22T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-137' AND title = 'Three doors on the home page');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-22T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-137' AND title = 'Three doors on the home page' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'A simpler results card', 'After a run, your speed is the large number on the card, with what the run was and any new personal best in a short line above it. Under your speed are your accuracy, your raw speed and your mistakes. Next test and Share are two buttons of the same size, side by side. Share is no longer inside More. Repeat, Practice my mistakes and More are a quiet row of words under the two buttons. More about this run, under the buttons, opens the rest: the time, your time typed today, the characters, each word, a replay and the other actions. Notes on the card, such as your daily goal or a lesson passed, are quiet lines under the numbers. Settings, under After a run, can still put the time back on the card.', 'live', '["typing-test","sharing"]', NULL, NULL, 'release-140', 0, NULL, NULL, '2026-11-23T12:00:00.000Z', '2026-11-23T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-140' AND title = 'A simpler results card');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-23T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-140' AND title = 'A simpler results card' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Your stats at a glance', 'Stats opens on four large numbers: your average speed, your accuracy, the time you typed and your streak. Week, Month, Year and All time, above the numbers, choose the time they cover. The reports with a time of their own have the same four. One chart under the numbers draws your speed by day, or by week or month over a longer time, and its title says which. On a phone the reports are plain names under the summary, two to a row, each with its one figure. The numbers count up as they appear, unless your device asks for less motion.', 'live', '["stats"]', NULL, NULL, 'release-143', 0, NULL, NULL, '2026-11-23T12:00:00.000Z', '2026-11-23T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-143' AND title = 'Your stats at a glance');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-23T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-143' AND title = 'Your stats at a glance' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'The Library opens on shelves', 'The Library opens on shelves of covers that scroll sideways: mysteries, horror, adventure, science fiction, comedy, travel, stories of 15 to 30 minutes, and the ancient world. Each has See all. Continue reading comes first while you have a book started and not finished, with how much of each you have typed. The short books to start with, and the books recommended for you, show their covers. The rest of the Library, from plays to the dictionary, is a list of large links under the shelves, grouped as the menu groups them. Every book is still listed below, and a search or a filter shows the list at once. On a computer with a mouse, arrows beside See all move a shelf along.', 'live', '["library"]', NULL, NULL, 'release-146', 0, NULL, NULL, '2026-11-23T12:00:00.000Z', '2026-11-23T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-146' AND title = 'The Library opens on shelves');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-23T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-146' AND title = 'The Library opens on shelves' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Missions in Play', 'Missions are in Play now, first among its large places, beside the games. Their page is where it was, and its back link leads to Play. On a phone, a long mission no longer pushes its Done off the edge of the screen.', 'live', '["games"]', NULL, NULL, 'release-147', 0, NULL, NULL, '2026-11-23T12:00:00.000Z', '2026-11-23T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-147' AND title = 'Missions in Play');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-23T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-147' AND title = 'Missions in Play' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Next test, always in reach', 'On a phone, Next test and Share stay on the screen after a run, just above the tabs, while the rest of the card scrolls under them.', 'live', '["typing-test","accessibility"]', NULL, NULL, 'release-150', 0, NULL, NULL, '2026-11-23T12:00:00.000Z', '2026-11-23T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-150' AND title = 'Next test, always in reach');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-23T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-150' AND title = 'Next test, always in reach' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Settings, the games and the footer, made simpler', 'On a computer, a group of Settings shows every group at its left, each with its value, so you can move between them in one press. Find a setting sits above them. A phone keeps the list and its pages. The games page opens on the newest game, large, with Play and your best in it. Every other game is a tile with your best, and each mode is still a link of its own with its best beside it. The footer is a directory of the site in five groups, from Practice to The site, side by side on a computer. On a phone each of the footer''s groups is a row that opens in place, and the group of the section you are in is open.', 'live', '["settings","games"]', NULL, NULL, 'release-155', 0, NULL, NULL, '2026-11-23T12:00:00.000Z', '2026-11-23T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-155' AND title = 'Settings, the games and the footer, made simpler');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-23T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-155' AND title = 'Settings, the games and the footer, made simpler' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Lessons opens on your next lesson', 'The lessons page opens on your next lesson, large, with Start. Under it is the course as a path of stages, each with how many of its lessons you have passed. All {{ modeLists.lessons.groups.length }} stages shows the rest, and a stage opens its lessons in the list below. Challenges opens on today''s challenge, large, with this week''s, the month''s and the year''s under it as plain rows, and every ladder below them. Endurance opens on the stamina plan, as a large card with a mark for each step. Learn''s pages have bolder titles, and More modes shows each mode as a large, plain link.', 'live', '["lessons"]', NULL, NULL, 'release-156', 0, NULL, NULL, '2026-11-23T12:00:00.000Z', '2026-11-23T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-156' AND title = 'Lessons opens on your next lesson');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-23T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-156' AND title = 'Lessons opens on your next lesson' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Simpler sheets, dialogs and notes', 'Every sheet and dialog has one frame: a grip on a phone, the title large, and Close as a round button beside it. A question before something that cannot be undone sits in the middle of the screen, a phone included, with Cancel first and the action dark beside it. The test''s setup on a phone shows the modes and the lengths as switches and the options as rows. On a taller phone it rises from the bottom, with Done at its foot. Filters on a list are quiet rows, each with its choice at the right, over Clear filters and Show. The note at the foot of the window is a dark bar with a mark beside its words. Unpinning, taking a text out of a collection, taking a text off the lessons page and clearing Recent each offer Undo in that note. An empty list says one thing and offers one way on, in the middle of the page.', 'live', '["look-and-sound","accessibility"]', NULL, NULL, 'release-160', 0, NULL, NULL, '2026-11-23T12:00:00.000Z', '2026-11-23T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-160' AND title = 'Simpler sheets, dialogs and notes');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-23T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-160' AND title = 'Simpler sheets, dialogs and notes' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'The site''s own pages, made simpler', 'Search opens on quick links under one large field, and its results sit in groups by kind, two to a row on a computer. The Assembly has a switch under its title for Everything, Ideas, Problems and To type. The Wire opens on its newest change, large, with every other change in quiet type under it. A shared run shows its speed very large and centered, with raw speed, accuracy and consistency in a row under it. Privacy, the terms, the license, the Field Manual and Why contribute have a bold title and lines at an easy length to read. The reviews and the thanks wall show each note as plain words and a name, and the page you reach at a wrong address has a bold title and one button.', 'live', '["help","look-and-sound","sharing"]', NULL, NULL, 'release-162', 0, NULL, NULL, '2026-11-23T12:00:00.000Z', '2026-11-23T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-162' AND title = 'The site''s own pages, made simpler');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-23T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-162' AND title = 'The site''s own pages, made simpler' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'The modifiers that are on, as a list', 'In Modifiers, beside the test and in Settings, the modifiers that are on are a short list under On, each with Turn off. Press it to turn that one off.', 'live', '["typing-test","settings"]', NULL, NULL, 'release-166', 0, NULL, NULL, '2026-11-24T12:00:00.000Z', '2026-11-24T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-166' AND title = 'The modifiers that are on, as a list');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-24T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-166' AND title = 'The modifiers that are on, as a list' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Ciphers', 'Ciphers, a game on the games page. A short sentence arrives in cipher, an intercepted dispatch. Type it, and each letter you find shows in every place its cipher letter stands. Some letters are given at the start, and a small key under the sentence lists the pairs found so far. A wrong key costs a few points; Enter shows a hidden letter, for no points. Three modes. Classic is five dispatches, scored by speed and accuracy. Sprint is as many as you can decode in 60 seconds. Daily is one dispatch a day, the same for everyone. The dispatches are proverbs and short lines written for the game. Achievements for Ciphers, in a group of their own.', 'live', '["games"]', NULL, NULL, 'release-167', 0, NULL, NULL, '2026-11-24T12:00:00.000Z', '2026-11-24T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-167' AND title = 'Ciphers');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-24T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-167' AND title = 'Ciphers' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Mental math', 'Mental math, on More modes: a problem is shown, such as 17 × 6, you type its answer, and the next one follows. Choose addition, subtraction, multiplication, division, squares, square roots, percentages, or a mix of them, with numbers of one, two or three digits, below zero or not. A run lasts 30, 60 or 120 seconds, or 10, 20 or 50 problems. The form keeps the choices of your last run. The card counts the problems you got right and how many a minute, lists the ones you missed with their answers, and keeps a best for each set of choices. A screen reader reads each problem in words, such as "17 times 6".', 'live', '["typing-test","accessibility"]', NULL, NULL, 'release-174', 0, NULL, NULL, '2026-11-24T12:00:00.000Z', '2026-11-24T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-174' AND title = 'Mental math');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-24T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-174' AND title = 'Mental math' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Six new ways for a word to go', 'Finished words has six new effects. Balloon lifts the word on a thin string that sways as it drifts up and away. Firecracker pops it in a flash and a few sparks in your theme''s colors. Gravity drops the letters off the line one by one, each with a little spin. Ice frosts the word over and breaks it into shards that fall. Sand crumbles it away from the bottom up. Ink stamp presses each letter onto the page with a faint smudge of ink, and the word stays as you typed it. With the key sounds on, Firecracker gives a faint crack and Ink stamp a soft thump, at your volume. Play on, beside Finished words, plays the effect on each word as you finish it or on each letter as you type it. A wrong letter stays as typed, so you can still find it. A system set to reduce motion gets Fade in place of the five that clear a word, and Ink stamp leaves the word as typed. None of the six moves the text or slows a key.', 'live', '["look-and-sound","settings"]', NULL, NULL, 'release-175', 0, NULL, NULL, '2026-11-24T12:00:00.000Z', '2026-11-24T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-175' AND title = 'Six new ways for a word to go');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-24T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-175' AND title = 'Six new ways for a word to go' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'problems', 'Fixes for reading and typing books', 'After you type a paragraph on its own, Type this page starts at the first paragraph you have not typed, with the ones above shown as typed. Restart still begins the page from the top. In the reader, the link back to the book, poem or list at the top of the page works again. In Zen reading on a phone, the clear band at the top of the screen now covers the text as it scrolls up, so the title no longer shows through it.', 'live', '["library"]', NULL, NULL, 'release-179', 0, NULL, NULL, '2026-11-24T12:00:00.000Z', '2026-11-24T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-179' AND title = 'Fixes for reading and typing books');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-24T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-179' AND title = 'Fixes for reading and typing books' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'problems', 'Face gear on every character', 'Glasses, beards and other face gear sit where they belong on every character, the chimpanzee and the orangutans included. Aviators, round field glasses and glowing eyes now sit on both eyes. Sideburns are no longer drawn on the orangutans, where they hung off the face.', 'live', '["profiles"]', NULL, NULL, 'release-180', 0, NULL, NULL, '2026-11-24T12:00:00.000Z', '2026-11-24T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-180' AND title = 'Face gear on every character');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-24T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-180' AND title = 'Face gear on every character' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Steadier reading', 'Reading one paragraph at a time, Previous, Next, the progress line and the book button stay at the foot of the screen, so they no longer move as the paragraphs change length. In Read on the practice page, the More button sits on the line of the chapter''s name.', 'live', '["library"]', NULL, NULL, 'release-181', 0, NULL, NULL, '2026-11-24T12:00:00.000Z', '2026-11-24T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-181' AND title = 'Steadier reading');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-24T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-181' AND title = 'Steadier reading' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Endless runs in the typing test', 'Endless runs are typed in the typing test, in the same place and the same type as every test, so a run no longer needs a page of its own. The first button in the test bar names the run and opens every mode, so the next run, or a test, is one press away. The digits of pi, e, the golden ratio, and the square root of 2 sit in groups of ten. The gaps are only drawn, so you type no space. The text scrolls a line at a time as you go, with the cursor''s line second, and the next digits load before you need them. Shown or from memory, and forward or backward, are choices in the test bar. Stop on error and Sudden death are in Test rules, and Ghost of your best is under Options. The results card is the test''s card, with how far you came as its large number, or a sprint''s time in seconds. Your bests stay as they were, and an old link to a run still opens it.', 'live', '["typing-test"]', NULL, NULL, 'release-182', 0, NULL, NULL, '2026-11-28T12:00:00.000Z', '2026-11-28T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-182' AND title = 'Endless runs in the typing test');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-28T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-182' AND title = 'Endless runs in the typing test' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Quizzes in the typing test', 'Capitals, Element symbols, Spelling bee, and Word chain are typed in the typing test, with the question large above the typing area. An answer is judged when you press Space, against every spelling that counts, so a wrong letter is not marked while you type. Your answers stay in the area as you give them. What a quiz asks and its length are choices in the test bar, and the results card lists each question you missed with its answer. Word chain shows its letter above the area with your chain so far under it. Your bests stay as they were, and an old link to a quiz still opens it.', 'live', '["typing-test"]', NULL, NULL, 'release-183', 0, NULL, NULL, '2026-11-28T12:00:00.000Z', '2026-11-28T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-183' AND title = 'Quizzes in the typing test');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-28T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-183' AND title = 'Quizzes in the typing test' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Mental math and Morse code in the test bar', 'The operations and the seconds of mental math are in the test bar. Turn on one or more, and more than one are mixed. The size of the numbers, numbers below zero, and a length in problems are under Options. On a phone, all of them are in the test''s sheet. With every operation turned off, the run does not start, and a line tells you to choose one. Mental math brings back your last choices, and each choice is in the address, so a link opens the same run. Morse code''s choices of words or letters, and of the code shown, played, or both, are in the test bar. The speed is under Options. Proverbs, riddles, numbers, Morse code, and fill in the blank name their mode in the first button of the test bar, which opens every mode. Back to more modes is gone. The blank for an answer in mental math no longer shows how many figures it has. The line that explains how to type an answer shows for your first three runs, then steps aside.', 'live', '["typing-test"]', NULL, NULL, 'release-184', 0, NULL, NULL, '2026-11-28T12:00:00.000Z', '2026-11-28T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-184' AND title = 'Mental math and Morse code in the test bar');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-28T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-184' AND title = 'Mental math and Morse code in the test bar' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'One way to choose a mode on a phone', 'On a phone, the test''s sheet starts with Mode, which names the mode you are in and opens every mode: the tests, then quizzes, numbers, endless runs, and words and sayings. The sheet no longer shows the eight tests a second time under Mode. A quiz''s choices, such as Symbol to name, show in full on a phone.', 'live', '["typing-test"]', NULL, NULL, 'release-187', 0, NULL, NULL, '2026-11-28T12:00:00.000Z', '2026-11-28T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-187' AND title = 'One way to choose a mode on a phone');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-28T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-187' AND title = 'One way to choose a mode on a phone' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Quieter menus', 'The menus come in a new order: Practice, Compete, Library, Play, and Learn. The menus on a computer and the bar on a phone follow it. Each menu shows its main places and a short list, and ends with a row that opens its section for the rest. Nothing was taken out: every link is on its section''s page. The Supply Depot and Your cache, with the Trading Post, are under You, in a group called Gear, beside what you keep. The Cache is now Your cache.', 'live', '["profiles","games"]', NULL, NULL, 'release-188', 0, NULL, NULL, '2026-11-28T12:00:00.000Z', '2026-11-28T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-188' AND title = 'Quieter menus');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-28T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-188' AND title = 'Quieter menus' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Choosing a mode on a phone', 'On a phone, pressing a mode in the Test sheet''s list did nothing. Each mode is now a button that picks it, closes the sheet, and starts the test. The Mode row opens a page of its own inside the sheet, with Test at the top left to go back. It shows one column of modes, grouped, with a check on the one you are in, and it scrolls on its own. The sheet''s own choices no longer move when you look at the modes.', 'live', '["typing-test","accessibility"]', NULL, NULL, 'release-189', 0, NULL, NULL, '2026-11-28T12:00:00.000Z', '2026-11-28T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-189' AND title = 'Choosing a mode on a phone');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-28T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-189' AND title = 'Choosing a mode on a phone' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Letter and adaptive practice live in Learn', 'Letter practice and Adaptive practice are no longer in the typing test''s Mode list, since they are practice, not tests. Find them in the Learn menu, under Training. Their addresses still work, and when you are in one, the Mode button names it.', 'live', '["typing-test"]', NULL, NULL, 'release-192', 0, NULL, NULL, '2026-11-28T12:00:00.000Z', '2026-11-28T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-192' AND title = 'Letter and adaptive practice live in Learn');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-28T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-192' AND title = 'Letter and adaptive practice live in Learn' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'One Mode button on a computer', 'On a computer, the typing test''s bar now starts with one Mode button, as it does on a phone. It names the test and opens a list of every mode: the tests first, then More modes. The list has a check on the mode you are in. The arrow keys move through it, Enter chooses, and Esc closes it. The row of test buttons is gone, so the bar has room for each test''s own choices.', 'live', '["typing-test"]', NULL, NULL, 'release-193', 0, NULL, NULL, '2026-11-28T12:00:00.000Z', '2026-11-28T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-193' AND title = 'One Mode button on a computer');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-28T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-193' AND title = 'One Mode button on a computer' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'A new look for the gorilla', 'The gorilla has a new look. It is the same drawing, made cleaner: the keys sit inside the G keyboard, and the bar of the G is smooth. The icon in your browser''s tab, the icon on your phone, and the picture that shows when you share a link all carry it. The gorilla''s back now runs in one line from the back of the head to the shoulder, with no gap at the neck. Where a picture is large enough, the gorilla has both eyes. In the dark theme the eyes are drawn for the dark. More gear in the Supply Depot: half-moon reading glasses, a quill behind the ear, a key cap earring, a jungle hat, a green eyeshade, a straw hat, a helmet with leaves, goggles, and berets in olive, navy, sand, and red with a gold star. Heart glasses come for Valentine''s Day and an antler headband for Christmas. Rare and Unique gear is now on sale in the Supply Depot beside Standard gear, Rare at 150 coins and Unique at 400. Every hat and every face item in the Supply Depot is drawn for each head, so it sits right on the gorillas, the orangutans, and the chimpanzee. The monocle sits on the left eye, and the party hat stands on top of the head.', 'live', '["look-and-sound","profiles"]', NULL, NULL, 'release-194', 0, NULL, NULL, '2026-11-28T12:00:00.000Z', '2026-11-28T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-194' AND title = 'A new look for the gorilla');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-28T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-194' AND title = 'A new look for the gorilla' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'New gear for the Supply Depot', 'Frames for your picture in contour lines, a typewriter ribbon, key caps, and a laurel, and bandanas in desert, checker, ochre, paisley, and key cap fabrics. Gear for your back: a field radio, a canteen, a rucksack with a bedroll, a map tube, and ink-stained gloves. Bat wings come for Halloween. Gear for your neck: binoculars, a pencil bandolier, a key cap bandolier, a typewriter ribbon scarf, a brass star medal, a bronze key medal, and a field collar with pins. Flags: a long pennant, a camp banner with a mountain, a checkered signal flag, and a camp banner with crossed quills. A star pennant comes for the Fourth of July. Backgrounds sit behind your picture and name at the head of the You page, and nameplates carry your rank and handle under your picture, set in the site''s own fonts. Cursors for the typing test: a pencil, a typebar, a quill, a firefly, a signal lamp, a brass cursor, a tracer, an ember, and a compass needle. A birthday candle comes for the site''s birthday, November 12 to 18. Personal best effects play once on the results card when you set a new personal best, then hold still: paper airplanes, fireflies, signal flares, smoke screens, and more. They never move if your device asks for less motion. Two pieces of gear are earned, never sold: the Signal flare frame for a 100-day streak, and the Aurora effect for reaching Legend rank. The Supply Depot shows how to earn each. The frames, bandanas, back gear, neck gear, and flags you already own are drawn again, with more detail where your picture is large and less where it is small.', 'live', '["profiles","look-and-sound","typing-test"]', NULL, NULL, 'release-195', 0, NULL, NULL, '2026-11-28T12:00:00.000Z', '2026-11-28T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-195' AND title = 'New gear for the Supply Depot');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-28T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-195' AND title = 'New gear for the Supply Depot' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Kinds of quarters', 'Your quarters can be another kind of place, from a treehouse village to a castle keep. A kind is bought once, and changing kind keeps every step you have built. The Airship and the Submarine are never sold. They are earned with Triple digits and Year of practice. The field quarters have a style for each step, such as a tree hut for the hut, bought once each. Your quarters now have a door, a roof, and a yard, and the Supply Depot sells things for each of them. The Supply Depot sells a gorilla weather vane for your roof, cut from the gorilla''s own outline. A shared result''s link and picture show the same accuracy as your results card. A run at 96.6% was 97 in the link and 96 on the card.', 'live', '["profiles"]', NULL, NULL, 'release-198', 0, NULL, NULL, '2026-11-29T12:00:00.000Z', '2026-11-29T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-198' AND title = 'Kinds of quarters');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-29T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-198' AND title = 'Kinds of quarters' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Standard text sizes, and more contrast', 'Text sizes are now the ones phones use: reading text is 17 pixels, and the smallest words are 12 pixels. On some phones and tablets, the text size you choose in the device''s settings now makes the site larger or smaller. Light and Dark have more contrast. Gray text is nearly as dark as the rest, the lines between rows show, and quiet buttons have a fill. Icons are drawn with a finer line. The tour is a row at the top of the Field Manual. It is no longer at the foot of Settings. A small icon after a link shows that it opens another site.', 'live', '["look-and-sound","accessibility"]', NULL, NULL, 'release-204', 0, NULL, NULL, '2026-11-29T12:00:00.000Z', '2026-11-29T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-204' AND title = 'Standard text sizes, and more contrast');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-29T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-204' AND title = 'Standard text sizes, and more contrast' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'problems', 'The line under the text, never cut off', 'The line under the text, which names the work, its author and where you are, is never cut off. On a narrow screen each part takes its own line, and a long one wraps.', 'live', '["typing-test","library"]', NULL, NULL, 'release-207', 0, NULL, NULL, '2026-11-29T12:00:00.000Z', '2026-11-29T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-207' AND title = 'The line under the text, never cut off');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-29T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-207' AND title = 'The line under the text, never cut off' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Quarters in the Supply Depot', 'The Supply Depot sells everything for your quarters under Quarters, beside the Gear: the kinds, the styles, and the things for each place, each a shelf with its count on sale. Your quarters show each kind and style with a small drawing of it and its whole name. One you do not own leads to the Supply Depot. Every card on a Supply Depot shelf is the same height, so the prices and the Buy buttons line up. Scarves, medals, and the other neck gear hang centered under the chin on every head. A cursor from the Supply Depot is as tall as the plain cursor and starts at the same height.', 'live', '["profiles","typing-test"]', NULL, NULL, 'release-208', 0, NULL, NULL, '2026-11-29T12:00:00.000Z', '2026-11-29T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-208' AND title = 'Quarters in the Supply Depot');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-29T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-208' AND title = 'Quarters in the Supply Depot' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'problems', 'Nothing cut off', 'Names, titles, and labels are never cut off. Where a line is too narrow, the words wrap onto the next line.', 'live', '["look-and-sound"]', NULL, NULL, 'release-209', 0, NULL, NULL, '2026-11-29T12:00:00.000Z', '2026-11-29T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-209' AND title = 'Nothing cut off');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-29T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-209' AND title = 'Nothing cut off' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'problems', 'Arrows on the story shelves', 'On a computer, the shelf at the top of Short stories and Plays has the Back and More arrows the Library''s shelves have.', 'live', '["library"]', NULL, NULL, 'small-fixes-november-29', 0, NULL, NULL, '2026-11-29T12:00:00.000Z', '2026-11-29T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'small-fixes-november-29' AND title = 'Arrows on the story shelves');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-29T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'small-fixes-november-29' AND title = 'Arrows on the story shelves' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Word chain knows everyday words', 'Word chain knows far more words: every word in Webster''s dictionary of 1913, and everyday words, plurals, and past tenses, such as eagle, children, and jumped. A word Word chain does not know can be suggested from the run. Word chain''s results card says where its words come from.', 'live', '["typing-test","games"]', NULL, NULL, 'release-210', 0, NULL, NULL, '2026-11-29T12:00:00.000Z', '2026-11-29T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-210' AND title = 'Word chain knows everyday words');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-29T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-210' AND title = 'Word chain knows everyday words' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Your quarters, front and center', 'Your quarters open on the picture of them from outside, as wide as the screen allows. Press the door to go inside, and Step outside, or Back, to come out. Inside, every place in the room is a button on the picture itself: press the desk, a shelf, the window, or the pet''s bed to choose what stands there. Outside, the door, the roof, and the yard work the same way. The next step stands beside your quarters as scaffolding, its planks laid as your coins and days of practice add up. Press it to see what it still needs, and to build it. List view shows the same choices as plain lists, and this browser remembers it. Going inside moves through the door, and happens at once when your device asks for less motion.', 'live', '["profiles","accessibility"]', NULL, NULL, 'release-212', 0, NULL, NULL, '2026-11-29T12:00:00.000Z', '2026-11-29T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-212' AND title = 'Your quarters, front and center');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-29T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-212' AND title = 'Your quarters, front and center' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'problems', 'The results card fits the smallest phones', 'On a phone 320 pixels wide, the results card fits one screen. The buttons under Next test and Share stay on one line, and the chart is a little shorter on a short screen.', 'live', '["typing-test"]', NULL, NULL, 'release-213', 0, NULL, NULL, '2026-11-29T12:00:00.000Z', '2026-11-29T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-213' AND title = 'The results card fits the smallest phones');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-29T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-213' AND title = 'The results card fits the smallest phones' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Proverbs and riddles to browse', 'Proverbs, in the Library menu, opens a list of all of Preston''s proverbs, each with the word he files it under. Search them by their words or their subject, filter the subjects by their first letter, and press one to type it. Riddles, in the Library menu, opens a list of every riddle with its book, and its answer stays hidden until you press Show the answer. Press a riddle to type its answer. A proverb or riddle you type to its end at 80% accuracy or better gets a check on its list. Proverbs and Riddles stay on the mode bar and in Every mode, for one at random.', 'live', '["library"]', NULL, NULL, 'release-215', 0, NULL, NULL, '2026-11-29T12:00:00.000Z', '2026-11-29T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-215' AND title = 'Proverbs and riddles to browse');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-29T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-215' AND title = 'Proverbs and riddles to browse' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'A living sky over your quarters', 'The sky over your quarters follows your own clock, through dawn, day, dusk, and night, and the hours blend into one another. Sunrise and sunset move with the season. It never asks where you are. The moon is tonight''s moon, in its true phase, and it crosses the sky through the night as the real one does. By day it is gone. At night the stars twinkle, each in its own time, and now and then a shooting star crosses the sky. Inside, the window shows the same sky. The lights in the room glow brighter at night, and sunlight comes through the window by day. Smoke drifts on the wind, a page of the open book on the desk turns now and then, and a sleeping pet breathes. Snow lies on the grass in winter, and the leaves turn in autumn. The sky rests while the page is out of sight, and with less motion asked for, it is a still picture of the right hour and the right moon.', 'live', '["profiles","accessibility"]', NULL, NULL, 'release-216', 0, NULL, NULL, '2026-11-29T12:00:00.000Z', '2026-11-29T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-216' AND title = 'A living sky over your quarters');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-29T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-216' AND title = 'A living sky over your quarters' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Number pad', 'Number pad, a mode of figures for the number pad, scored in keystrokes per hour as data-entry tests score it. Type each figure, then Enter. Choose whole numbers, decimals, or both mixed, and 1, 3, or 5 minutes in the test bar, or 25, 50, or 100 figures under Options. The results card shows your keystrokes per hour beside your speed, and each set of choices keeps its own best. A keyboard without a number pad works too: the top row''s digits and the main Enter type the same. The achievement Every mode on More modes counts Number pad among the modes.', 'live', '["typing-test"]', NULL, NULL, 'release-217', 0, NULL, NULL, '2026-11-29T12:00:00.000Z', '2026-11-29T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-217' AND title = 'Number pad');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-29T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-217' AND title = 'Number pad' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Shared results name their mode', 'A shared result''s preview picture names the mode you typed, and its title gives your speed. A link to a book, a story, an idiom, a parable, a poem, the lessons, or the challenges shows one picture for its kind.', 'live', '["sharing","library"]', NULL, NULL, 'release-218', 0, NULL, NULL, '2026-11-29T12:00:00.000Z', '2026-11-29T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-218' AND title = 'Shared results name their mode');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-29T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-218' AND title = 'Shared results name their mode' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Six new books', 'Six books from Standard Ebooks, among them *Sir Nigel* by Arthur Conan Doyle, *Confessions of Zeno* by Italo Svevo, and *A Fighting Man of Mars* and *The Cave Girl* by Edgar Rice Burroughs. Each has its cover. The books from Standard Ebooks have its editors'' latest corrections, such as a missing word put back or a misprint put right. A numbered list in a book keeps its numbers, as in the articles of the Declaration of the Rights of Man in *The Rights of Man*.', 'live', '["library"]', NULL, NULL, 'release-219', 0, NULL, NULL, '2026-11-29T12:00:00.000Z', '2026-11-29T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-219' AND title = 'Six new books');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-29T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-219' AND title = 'Six new books' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'The words blur until you start', 'On a computer, the words of a test are blurred until the test has your keyboard, so you can''t learn them by heart before you start. "Click or press a key to start" stays sharp above them, and a click or a key brings the words back at once, in the same place. If you click away during a run, the words blur until you come back. To keep the words sharp, turn off Blur the text until it has focus, under Settings, While you type, Around the text. With reduced motion, the blur comes without a fade.', 'live', '["typing-test","settings"]', NULL, NULL, 'release-221', 0, NULL, NULL, '2026-11-29T12:00:00.000Z', '2026-11-29T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-221' AND title = 'The words blur until you start');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-29T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-221' AND title = 'The words blur until you start' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Quieter Settings', 'Each page of Settings has one information button, beside its title, in place of one on every group of rows. It opens the Field Manual''s first words on each part of the page. The notes that stood under the rows are in that window now, each led by its group''s name. A warning stays beside its rows, as under Start over, which cannot be undone. A new profile no longer shows two settings of the results card''s layout as changed.', 'live', '["settings"]', NULL, NULL, 'release-222', 0, NULL, NULL, '2026-11-30T12:00:00.000Z', '2026-11-30T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-222' AND title = 'Quieter Settings');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-30T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-222' AND title = 'Quieter Settings' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Quieter lessons', 'In Every lesson on the lessons page, each stage is folded under its name and its count of lessons. Press a stage to open it. The stage of your next lesson starts open. A search or a filter opens every stage it finds. What each stage teaches, and the line for people new to touch typing, are in the information button beside the title.', 'live', '["lessons"]', NULL, NULL, 'release-224', 0, NULL, NULL, '2026-11-30T12:00:00.000Z', '2026-11-30T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-224' AND title = 'Quieter lessons');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-30T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-224' AND title = 'Quieter lessons' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Quieter word lists', 'The word lists page folds its lists by group: English, other languages, code, and drills and collections. Each group shows its name and how many lists it holds. Every group starts closed, so they fit on one screen. If you type on a list other than English 1k, its group starts open. A search or a filter opens every group it finds, and the search still finds a list by what it holds. What each list is now sits in the information button beside the title, a line for each list, so each row shows its name, its size, and Practice. The sources and credits for the lists fold under one row at the foot of the page. Press it to read them. Each list''s own page still names its source.', 'live', '["library","languages"]', NULL, NULL, 'release-225', 0, NULL, NULL, '2026-11-30T12:00:00.000Z', '2026-11-30T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-225' AND title = 'Quieter word lists');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-30T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-225' AND title = 'Quieter word lists' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Quieter More modes', 'On More modes, each row shows the mode''s name alone, so a group reads at a glance. What each mode is, group by group, is in the information button beside the title.', 'live', '["typing-test"]', NULL, NULL, 'release-226', 0, NULL, NULL, '2026-11-30T12:00:00.000Z', '2026-11-30T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-226' AND title = 'Quieter More modes');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-30T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-226' AND title = 'Quieter More modes' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Pinned and recent, and shared setups', 'A pin button beside Options opens Pinned and recent: your pins, then the tests you started last, each on a row of its own. A long name wraps onto another line, and one press starts it. Your pins are no longer a row at the top of Options that scrolled sideways. Pin this setup is in the new menu, with Unpin beside each pin. Share this setup, in the same menu, makes a short link to your test as you set it up: its mode, length, word list, punctuation, numbers and modifiers. Share this test on a results card makes the same link. A shared setup opens with its name above the text. Your own settings stay as they are unless you press Keep these settings, and Pin this setup is beside it. A shared setup link that cannot be read opens your usual test and says so. A long pin name is kept whole. It was cut short with an ellipsis.', 'live', '["typing-test","sharing"]', NULL, NULL, 'release-228', 0, NULL, NULL, '2026-11-30T12:00:00.000Z', '2026-11-30T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-228' AND title = 'Pinned and recent, and shared setups');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-30T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-228' AND title = 'Pinned and recent, and shared setups' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Choosing for your quarters, in pictures', 'In Your quarters, choosing a kind, a style or what stands in a place is a grid of pictures, each with its name under it. Press one you own to choose it. A picture you do not own yet shows its price, or the award of the achievement that earns it. Press it to see it larger, with the way to it in the Supply Depot. A place with nothing in it yet shows what the Supply Depot sells for it, and a button that takes you there. The next step in Your quarters shows only what it needs and Build. How steps work is in the information button beside the title. Hide spots, under the picture of your quarters, shows it without the dots. Each place still opens when you press it.', 'live', '["profiles","accessibility"]', NULL, NULL, 'release-230', 0, NULL, NULL, '2026-11-30T12:00:00.000Z', '2026-11-30T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-230' AND title = 'Choosing for your quarters, in pictures');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-30T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-230' AND title = 'Choosing for your quarters, in pictures' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Eyes for every face', 'Every face for your picture now has the gorilla''s own eyes, drawn like the first face''s, with an iris and a glint of light. They read in light and dark, large and small. The lids show each face: lowered for sleepy, tired, and skeptical, narrowed for determined, wide for surprised, and lifted by a grin. At rest, proud, and the wink close the eye in a clean line.', 'live', '["profiles","look-and-sound"]', NULL, NULL, 'release-232', 0, NULL, NULL, '2026-11-30T12:00:00.000Z', '2026-11-30T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-232' AND title = 'Eyes for every face');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-30T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-232' AND title = 'Eyes for every face' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Next word goes on through the dictionary', 'When you type a word from the dictionary page, Next word brings the word after it on that page, in the same order. If the dictionary page showed only your favorites, the words you typed, or the ones not yet typed, Next word keeps to that list. After the last word, it takes you back to the dictionary. A restart there types the same word again. Dictionary tests from the Mode list still bring a word at random.', 'live', '["library","typing-test"]', NULL, NULL, 'release-233', 0, NULL, NULL, '2026-11-30T12:00:00.000Z', '2026-11-30T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-233' AND title = 'Next word goes on through the dictionary');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-30T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-233' AND title = 'Next word goes on through the dictionary' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'The whole dictionary', 'The dictionary holds all of Webster''s of 1913: {{ dictionaryAz.total | num }} entries under {{ dictionaryAz.entries | num }} words, with names, phrases such as "air engine", and old senses, which keep the dictionary''s own labels, such as [Obs.] for obsolete. Every sense of a word is an entry of its own, typed with its number, such as "lucid (adj.) 1: Shining; bright; resplendent." On the dictionary page, each word shows its part of speech and then its senses, numbered, each with its own star, check, and Type. X has entries now. The entries you typed and your favorites stay marked. Today''s word is still a word that modern books print. Left out are cross-references, definitions with Greek or other characters a key cannot type, definitions the word filter holds back, and definitions the transcription broke.', 'live', '["library","typing-test"]', NULL, NULL, 'release-236', 0, NULL, NULL, '2026-11-30T12:00:00.000Z', '2026-11-30T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-236' AND title = 'The whole dictionary');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-30T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-236' AND title = 'The whole dictionary' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'problems', 'Bars that line up with the page', 'On a wide screen, Stats and Settings opened over a page kept their name at the far left of the window and Close at the far right. Both now line up with the edges of the page under them. On a wide screen, the announcement above the header started at the window''s left edge. Its words and its close button now line up with the header and the page.', 'live', '["stats","settings"]', NULL, NULL, 'release-237', 0, NULL, NULL, '2026-11-30T12:00:00.000Z', '2026-11-30T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-237' AND title = 'Bars that line up with the page');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-30T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-237' AND title = 'Bars that line up with the page' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Your picture in Stats, and keys that agree', 'Your picture beside Your stats draws when Stats opens over another page. It was an empty gray circle with your rank beside it. Slowest keys and Keys at a glance agree. A capital letter in Slowest keys now reads "Shift Z", and each letter in Keys at a glance counts both its cases. A key''s speed in Stats leaves out the presses that have no time of their own, such as the first key of a run and a key after a long pause. They made keys read faster than you typed them. A key you typed before that fix reads true once you type it 20 more times. The tooltip on a letter in Keys at a glance gives each case on its own, such as z and Z with Shift. The keyboard heatmap does the same. Slowest keys says "Average key" and "all time", and Keys at a glance says "All time", since both count every press you have ever typed. The guide says why a key''s speed is usually faster than a run''s.', 'live', '["stats"]', NULL, NULL, 'release-238', 0, NULL, NULL, '2026-11-30T12:00:00.000Z', '2026-11-30T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-238' AND title = 'Your picture in Stats, and keys that agree');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-30T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-238' AND title = 'Your picture in Stats, and keys that agree' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'A wider Supply Depot', 'On a wide screen, the Supply Depot is laid out in two columns. Your picture, your coins, and the links to Missions, Your cache, and Your quarters stay in view on the left while you look through the shelves on the right. An open shelf shows its items in rows across the page, so you see many more at once without scrolling.', 'live', '["profiles"]', NULL, NULL, 'release-239', 0, NULL, NULL, '2026-11-30T12:00:00.000Z', '2026-11-30T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-239' AND title = 'A wider Supply Depot');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-30T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-239' AND title = 'A wider Supply Depot' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Your quarters, every thing in its place', 'Your quarters fly the country flag you wear in your picture, on a pole of its own beside them. It costs nothing, and choosing Nothing in its place takes it down. The library ladder, the crate bookcase and the stone bookends show at the Hut and the Bungalow too. The ladder leans on the bookcase, clear of the trophy shelf and the desk, and the globe stands clear of the desk. A thing on the roof, such as the birdhouse, no longer covers your quarters'' own flag; the flag stands beside it. On the Riverboat, a thing on the roof no longer stands in the sky. The tire swing hangs from a frame of its own, and an oil lamp, candles or a firefly jar no longer stand in front of a window box. The crate shelf is deeper, so every trophy stands inside it, and each medal stands on a small stand. Steam rises from the tin mug, and the fish swims in its bowl. With reduced motion, both stay still. When you place something, a short note says so at the foot of the picture, not above the page. A place''s choices open beside it and stay inside the picture. A place your quarters do not have at their step, such as the Tent''s window or the Raft''s door, says where what you choose there shows.', 'live', '["profiles"]', NULL, NULL, 'release-240', 0, NULL, NULL, '2026-11-30T12:00:00.000Z', '2026-11-30T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-240' AND title = 'Your quarters, every thing in its place');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-30T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-240' AND title = 'Your quarters, every thing in its place' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'problems', 'Truer numbers after a run', 'Speed now counts only what stands at the end of a run. A letter you delete takes back its credit, so a run with many corrections may read a little lower than before. Raw speed still counts every key. A timed test ends on time. A test left in another tab pauses until your next key, and a key after the bell no longer counts. A run with fewer than two finished words shows a dash for consistency, not 100%, and the consistency challenges say it measures an even speed word by word. Accuracy is rounded down everywhere, so 99.6% shows as 99% on the card, in the live numbers, in your history and in Stats. A missed minimum or goal shows a decimal where the two numbers would read the same, such as 49.6 wpm under a 50 wpm minimum. Each word has one speed, its letters and the space after it, in the word strip, the chart of each word, consistency and the burst minimum, and a word you go back and fix counts once. Speed in characters per minute and the other units is worked out before it is rounded, on the card and, for runs from now on, in your history and Stats. Raw speed counts the marks Skip punctuation clears for you. The line under the keys that slowed you down gives the true average of every key. Dictation says the clock starts at your first key, so the time you spend listening before it does not count.', 'live', '["typing-test","stats"]', NULL, NULL, 'release-241', 0, NULL, NULL, '2026-11-30T12:00:00.000Z', '2026-11-30T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-241' AND title = 'Truer numbers after a run');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-30T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-241' AND title = 'Truer numbers after a run' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'A course that teaches each key first', 'Every lesson now uses only the keys the course has taught before it. The home row lessons teach the whole home row, G and H included, with the one-key drills beside them, and Shift and the basic marks come before any sentence. Lessons no longer include code. In their place are two new stages: symbols in everyday writing, such as prices, dates and scores, and short reading passages from the library, from plain to demanding. Code practice stays in the word lists and tests. To pass a lesson you now need 95% accuracy, at a speed that starts at 12 wpm on the home row and rises stage by stage. The results card says which part you missed, and asks you to slow down when accuracy is short. After every fifth lesson comes a short review of the keys you miss most. A lesson you did not pass comes back the next day, marked Review. The pair lessons use real words that hold the pairs they name, and the lessons page shows the course as its stages, each with your progress. Work on next, on Stats, and adaptive practice choose the same keys: the ones you miss most, then the slowest for their finger, from your recent typing. A missed word leaves your list once you type it cleanly three times. Letter training asks 25 wpm at first, and only the newest letter must reach the speed. A letter that was ready stays ready unless it slips well back. Break reminders start on, every 25 minutes of typing. You can change them or turn them off in Settings. Keys that slowed you down, on the results card, now need five presses before a key is named.', 'live', '["lessons","stats","settings"]', NULL, NULL, 'release-247', 0, NULL, NULL, '2026-11-30T12:00:00.000Z', '2026-11-30T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-247' AND title = 'A course that teaches each key first');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-30T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-247' AND title = 'A course that teaches each key first' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'problems', 'Play a random game, on the screen', 'On a phone, Play a random game sits inside the page''s margin. Before, its left edge ran off the screen.', 'live', '["games"]', NULL, NULL, 'release-251', 0, NULL, NULL, '2026-11-30T12:00:00.000Z', '2026-11-30T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-251' AND title = 'Play a random game, on the screen');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-30T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-251' AND title = 'Play a random game, on the screen' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Stats you can read by keyboard, in fewer places', 'Recent runs is part of History now. Each row there has its Share button and the time the run took, and you can sort by it. Each personal best opens its own history: the runs that raised it, newest first. It takes the place of the Records timeline. The keyboard in Keys and fingers has a third coloring, Mastery, which Keys at a glance used to show. Its Show as a table lists every character. Lessons in Progress are one list: each lesson''s latest result, its best, whether you passed it, and an arrow for the way your speed is going. Long titles wrap. You can move around the keyboard with the arrow keys, and the card under it follows. The legend says what each color means. Speed by run, Fingers, the lessons and the day''s hours each have a table or a description that a screen reader reads. Missed words is a real list. Its sort buttons say which one is on, and the list scrolls from the keyboard. Slowest keys give their samples and error rate from the keyboard too.', 'live', '["stats","accessibility"]', NULL, NULL, 'release-255', 0, NULL, NULL, '2026-11-30T12:00:00.000Z', '2026-11-30T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-255' AND title = 'Stats you can read by keyboard, in fewer places');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-30T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-255' AND title = 'Stats you can read by keyboard, in fewer places' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Stats that show what holds you back', 'Slowest letter pairs, in Letters and words, lists the pairs you type slowest, each with its speed and how many presses it is from, in place of the bigram chord. A pair you have typed only a few times cannot top the list. Press a letter pair to see the letter before it that slows it most. Speed, in Progress, opens on your measured speed, which a hard text does not drag down, in a band that shows how sure the line is. All runs still shows the speed of each run. Under it, one sentence says whether you are rising or holding steady. When you are clearly rising, it says about how many weeks the next rank may take, and so does your rank. The results card says what a new best beat, "up 2.4 on 68", and after a test that set none, your best and your usual speed for that test. Errors shows whether you type faster or slower in the second half of a run. Accuracy shows the share of your mistakes you fixed before the end, and the card''s Mistakes says how many you fixed. Missed words has a Slow list: the words you pause before, with Practice these. A word you type quickly and with no mistake three times leaves it. A key in the keyboard shows how often it holds you up ("median 160 ms, hesitates 1 in 8") and the keys you type in its place. The character table lists those keys too. Both start empty and fill as you type. A letter pair''s time counts only the presses that were timed, so a pair typed after a pause no longer reads fast.', 'live', '["stats","typing-test"]', NULL, NULL, 'release-256', 0, NULL, NULL, '2026-11-30T12:00:00.000Z', '2026-11-30T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-256' AND title = 'Stats that show what holds you back');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-30T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-256' AND title = 'Stats that show what holds you back' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Exact speeds, to two decimal places', 'Every speed shows to two decimal places, such as 39.47 wpm, on the results card, the live numbers, Stats, the boards, shared runs and games. It is rounded once from the exact figure, so 39.47 wpm no longer shows as 40. In another unit, the speed is worked out from the exact figure too: 197.35 cpm, 0.66 wps, 2,368.20 wph. A run saved before today shows the speed it kept, to two places, such as 39.40 wpm. Next to a rank''s start or a goal, your speed is rounded down, never up, so 29.996 wpm reads 29.99 beside a rank that begins at 30 wpm. A run whose speed shows under a goal or a lesson''s pass mark no longer passes it. Show decimals, in Settings, starts on. Turn it off to see whole numbers, each rounded once from the exact speed.', 'live', '["typing-test","stats","compete","settings"]', NULL, NULL, 'release-257', 0, NULL, NULL, '2026-12-01T12:00:00.000Z', '2026-12-01T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-257' AND title = 'Exact speeds, to two decimal places');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-01T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-257' AND title = 'Exact speeds, to two decimal places' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Quieter Missions and quarters', 'Missions says how missions and campaigns work once, in the information button beside the title, and no longer again under each one. Under the campaign, only the days you have done show. List view in Your quarters drops its notes, since the information button beside the title says the same. It now also says that changing kind keeps every thing in place.', 'live', '["profiles"]', NULL, NULL, 'release-258', 0, NULL, NULL, '2026-12-01T12:00:00.000Z', '2026-12-01T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-258' AND title = 'Quieter Missions and quarters');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-01T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-258' AND title = 'Quieter Missions and quarters' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Your picture, one part at a time', 'Your picture shows one part at a time, in tabs: Character, Face, Bandana and More. Your picture stays in view above them, and the page opens on the tab you last used. The tabs work from the keyboard: the arrow keys move between them, and Home and End go to the first and the last.', 'live', '["profiles"]', NULL, NULL, 'release-259', 0, NULL, NULL, '2026-12-01T12:00:00.000Z', '2026-12-01T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-259' AND title = 'Your picture, one part at a time');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-01T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-259' AND title = 'Your picture, one part at a time' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Drills from your own mistakes', 'Errors, in Stats, names the keys you mix up: the pairs of letters you most often type in each other''s place. Press a pair for a short drill of the two. The drill sets the two letters side by side, then gives words that hold both, and for keys under the same finger of each hand, words that move from hand to hand. A key in the keyboard offers the same drill, as "Practice r against t", once you have mixed the two up 5 times. After a run with such a slip, the results card offers Practice the keys you mixed up. The drill is practice, so it sets no personal best, and in Training it uses only the letters you have opened.', 'live', '["stats","typing-test"]', NULL, NULL, 'release-260', 0, NULL, NULL, '2026-12-01T12:00:00.000Z', '2026-12-01T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-260' AND title = 'Drills from your own mistakes');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-01T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-260' AND title = 'Drills from your own mistakes' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Every place, at every step', 'The Airship and the Submarine fly the country flag you wear too: from a short staff off the balloon''s basket or the gondola''s stern, and from the diving bell''s side or the conning tower. Every kind of quarters has a door, a roof and a yard at every step. The Raft has a canvas shelter, the Watchtower a ladder up to its door, the Telescope a cabinet, and the Fallen stones a doorway still standing. Boats moor a float, the train stops by a platform, the balloons and the Airship tie up to a deck above the clouds, and the Submarine sets things on a ledge of the sea floor. What you choose for the Door, the Yard or the Country flag shows at every kind and step, so changing kind or building a step never hides it.', 'live', '["profiles"]', NULL, NULL, 'release-261', 0, NULL, NULL, '2026-12-01T12:00:00.000Z', '2026-12-01T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-261' AND title = 'Every place, at every step');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-01T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-261' AND title = 'Every place, at every step' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Correspondence and Myths', 'Correspondence, a mode of famous letters, each whole as it was printed: Lincoln to Lydia Bixby, Abigail Adams asking her husband to "remember the ladies," Keats to Fanny Brawne, and letters by Austen, Darwin, Franklin, Jefferson, Napoleon, Twain and Lamb. Over a letter is the person it was written to, and under it the writer, the date and the edition. Myths, a mode of Greek and Roman, Norse and Arthurian myths as Thomas Bulfinch told them, one test each. Correspondence and Myths in the Library menu list every letter and myth. Filter the letters by writer and the myths by tradition, search them, and press one to type it. A check marks one you typed to its end. Both are on the mode bar and in Every mode, for one at random, and the search finds each letter and myth. The achievement Every mode on More modes counts Correspondence and Myths among the modes.', 'live', '["library","typing-test"]', NULL, NULL, 'release-262', 0, NULL, NULL, '2026-12-01T12:00:00.000Z', '2026-12-01T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-262' AND title = 'Correspondence and Myths');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-01T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-262' AND title = 'Correspondence and Myths' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'The 1911 encyclopedia', 'The 1911 encyclopedia, in the Library: {{ eb1911.total | num }} articles of the eleventh edition of the *Encyclopædia Britannica*, A to Z, each as printed. Pick a letter or find an article by its title. Type an article''s opening paragraph as one test, or the whole article a section at a time, from where you stopped. Each article says how long it takes to type before you start, at your own speed or at 40 wpm, and its page shows how much of it you have typed. Encyclopedia, in the Mode list, types the opening paragraph of an article drawn at random. Search finds the articles by their titles.', 'live', '["library","typing-test"]', NULL, NULL, 'release-264', 0, NULL, NULL, '2026-12-01T12:00:00.000Z', '2026-12-01T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-264' AND title = 'The 1911 encyclopedia');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-01T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-264' AND title = 'The 1911 encyclopedia' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Take a 911 call', 'The 911 dispatcher mode, in Practice. A made-up caller reports an emergency in your device''s voice, and you type what you hear into a call taker''s fields, with Tab between them. The fields are the address, the callback number, what happened, how many need care, any hazard, and the caller''s name. The fields come in the order the national 911 call-processing standard sets, and the address is typed in the Postal Service''s standard form, abbreviations and all. A wrong character in the address or the callback number means help can''t be sent. The rest is scored as the national quality-assurance standard''s score sheets score a call, and the card says whether you caught the one urgent detail in each call. The card shows your time against the 60 or 90 seconds the call-processing standard asks for, and your speed. Play the call at your usual speed, a quarter faster, or once with no replay, and hear names spelled in the NATO or the older police alphabet.', 'live', '["typing-test"]', NULL, NULL, 'release-265', 0, NULL, NULL, '2026-12-01T12:00:00.000Z', '2026-12-01T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-265' AND title = 'Take a 911 call');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-01T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-265' AND title = 'Take a 911 call' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Every conversation in the library', 'Dialogue mode draws from every conversation it can find in the library''s novels and short stories, not a handful from each. It finds speech set in single quotes, as British editions print it, and speech that opens with a dash. A paragraph that mixes speech with what the speaker does keeps both, and a long speech is kept whole. A long conversation is typed in parts, each ending where one speaker stops and the next begins, or at the end of a sentence. The results card offers the next part. Each book or story with a passage of the length you chose comes up as often as any other, so a long novel full of talk no longer crowds out a short story. A link to a passage you typed or pinned before still opens it.', 'live', '["typing-test","library"]', NULL, NULL, 'release-266', 0, NULL, NULL, '2026-12-01T12:00:00.000Z', '2026-12-01T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-266' AND title = 'Every conversation in the library');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-01T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-266' AND title = 'Every conversation in the library' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'A page for dialogue', 'The dialogue page lists every novel and short story with dialogue, books and stories apart, and searches them by title and author. Open a book or a story to see its conversations in order, under their chapters: the first sentence of each, whole, its length, and Type to type it. Chapters goes straight to the first conversation of any chapter, and Show more brings the next ones. Dialogue in the Practice menu opens the page, and the Library menu has it too. Dialogue in the mode bar still brings one at random. After typing a conversation from the page, Back to dialogue returns you to it.', 'live', '["library","typing-test"]', NULL, NULL, 'release-267', 0, NULL, NULL, '2026-12-01T12:00:00.000Z', '2026-12-01T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-267' AND title = 'A page for dialogue');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-01T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-267' AND title = 'A page for dialogue' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'More quotes from the library', 'More quotes from the library, from books that had none until now, such as *Bleak House*, *Hard Times*, *Heart of Darkness* and *On the Duty of Civil Disobedience*. Each opens at its place in the book. A random quote picks a work first and then one of its quotes, so a book with many quotes comes up no more often than a poem with one.', 'live', '["library","typing-test"]', NULL, NULL, 'release-269', 0, NULL, NULL, '2026-12-01T12:00:00.000Z', '2026-12-01T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-269' AND title = 'More quotes from the library');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-01T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-269' AND title = 'More quotes from the library' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Quotes from the rest of the library', 'More quotes from the library, from the rest of the books that had none, such as *The Mysteries of Udolpho*, *The Octopus*, *The Song of the Lark*, *White Fang* and *The Wind in the Willows*. Each opens at its place in the book.', 'live', '["library","typing-test"]', NULL, NULL, 'release-271', 0, NULL, NULL, '2026-12-01T12:00:00.000Z', '2026-12-01T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-271' AND title = 'Quotes from the rest of the library');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-01T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-271' AND title = 'Quotes from the rest of the library' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Lines people know, in the quotes', 'More quotes, many of them lines people already know, from the books, stories, plays and speeches in the library, such as *Walden*, *Leaves of Grass*, *The Picture of Dorian Gray* and *Orthodoxy*. Each opens at its place in the text. Quotes from writers whose books are not in the library yet, such as William Blake, Emily Dickinson, Henry Wadsworth Longfellow and William Wordsworth, each typed from an early printing of the writer''s own work, which the results card names. On the quotes list, the Found in filter calls the quotes typed from old editions Early printings. *Right Ho, Jeeves* gives its year as 1934, when it was first published, not 1922.', 'live', '["library","typing-test"]', NULL, NULL, 'release-273', 0, NULL, NULL, '2026-12-01T12:00:00.000Z', '2026-12-01T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-273' AND title = 'Lines people know, in the quotes');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-01T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-273' AND title = 'Lines people know, in the quotes' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'The whole 1911 encyclopedia', 'The 1911 encyclopedia now holds every article with text of its own, signed or not, from a line on a word to a long article on a country. An article in parts, such as Japan or Egypt, comes whole, each part a section of it. Articles whose pages are not proofread yet are here too, and the guide says how many. Each letter of the encyclopedia has a page of its own, so a page holds a letter''s articles and not all of them, and the first page holds the letters and the search. The search on the encyclopedia''s page finds an article by the start of the words in its title, and loads much less to do it. A note printed in an article''s margin no longer runs into the sentence beside it. It names the section it starts. A formula set on a line of its own no longer names a section of an article.', 'live', '["library"]', NULL, NULL, 'release-274', 0, NULL, NULL, '2026-12-01T12:00:00.000Z', '2026-12-01T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-274' AND title = 'The whole 1911 encyclopedia');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-01T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-274' AND title = 'The whole 1911 encyclopedia' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'A cleaner personal best line', 'A new personal best on the results card now reads "2.40 wpm faster than your old best, 68.00 wpm", beside the words New personal best, with no comma left standing on its own.', 'live', '["typing-test"]', NULL, NULL, 'release-275', 0, NULL, NULL, '2026-12-05T12:00:00.000Z', '2026-12-05T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-275' AND title = 'A cleaner personal best line');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-05T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-275' AND title = 'A cleaner personal best line' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'A name for every page', 'Every page has its own name in the browser tab and in search results, short enough to read whole, and no two pages share one. The line under each page in search results is one plain sentence, and a poem or parable no longer shows a passage cut off partway. A short story, poem, speech, or parable has its name in quotation marks in the browser tab and in search results, as it does in the line under it. Books and plays stay plain.', 'live', '["library"]', NULL, NULL, 'release-277', 0, NULL, NULL, '2026-12-05T12:00:00.000Z', '2026-12-05T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-277' AND title = 'A name for every page');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-05T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-277' AND title = 'A name for every page' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'problems', 'A blank line before a recipe''s method', 'A recipe''s ingredients now sit together as one list, with a blank line between the last ingredient and the method. Before, the first two ingredients stood apart and the last ran into the method.', 'live', '["typing-test","library"]', NULL, NULL, 'release-278', 0, NULL, NULL, '2026-12-05T12:00:00.000Z', '2026-12-05T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-278' AND title = 'A blank line before a recipe''s method');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-05T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-278' AND title = 'A blank line before a recipe''s method' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'A fairer 911 call', 'The 911 dispatcher accepts a street type or a direction either way. "Parkway" and "Pkwy" are the same, and so are "North" and "N". The card still shows the standard form. A street''s name with one letter wrong no longer stops help. It earns half the address''s points, and the card calls it close. A wrong house number still stops it. A cross street the caller named and the record misses or gets wrong costs half the address''s points, but no longer stops help. The caller''s first name is only spoken, so a letter off, or two letters swapped, as in Jaime and Jamie, counts. A wrong first name with the family name right earns half the name''s points. The urgent detail counts when its key words are in What happened as well as in Hazards, and Hazards may be left empty. On a narrow screen, the four tiles on the 911 dispatcher''s card broke words in two ("wp / m", "Miss / ed"). They now sit two by two and wrap only between words.', 'live', '["typing-test","accessibility"]', NULL, NULL, 'release-279', 0, NULL, NULL, '2026-12-05T12:00:00.000Z', '2026-12-05T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-279' AND title = 'A fairer 911 call');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-05T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-279' AND title = 'A fairer 911 call' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'A quieter page for each encyclopedia article', 'An article of the 1911 encyclopedia opens as a book does: the title with an information button, one line of how much you have typed, and the two ways to type it. Where it was printed, its length and the time left are in the sheet. The encyclopedia is now called Encyclopedia Britannica on the site''s own pages, spelled as you would type it. Its formal credit, as printed, stays in the sheet.', 'live', '["library"]', NULL, NULL, 'release-280', 0, NULL, NULL, '2026-12-05T12:00:00.000Z', '2026-12-05T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-280' AND title = 'A quieter page for each encyclopedia article');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-05T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-280' AND title = 'A quieter page for each encyclopedia article' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'One bar for every mode', 'Myths, recipes and letters have a Read button, in the test and on their lists. It shows the text to read, and Type this goes on from where you were reading. A recipe in the reader shows its ingredients as a list, with a blank line before the method. The bar above the text is the same in every mode. The way back, Mode, the lengths, Options and Pin are at the left. The paragraph actions, Read and Restart are at the right. A myth, a recipe and a letter are typed as a poem is, with Restart paragraph, Skip sentence and Skip paragraph. Mode and Pin no longer sit in the middle of the bar in a myth, a recipe or a letter. The way back from a letter reads "Back to correspondence", in lower case like the others.', 'live', '["typing-test","library"]', NULL, NULL, 'release-281', 0, NULL, NULL, '2026-12-05T12:00:00.000Z', '2026-12-05T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-281' AND title = 'One bar for every mode');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-05T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-281' AND title = 'One bar for every mode' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'problems', 'Whole words at every width', 'Search boxes on lists of songs, quotes, books, lessons and the rest show their whole hint on a small phone. Each now says what it searches in a few words, and the full description is still read out by a screen reader. The text in the typing bar''s mode button, such as "The phonetic alphabet" or "The square root of 2", wraps onto a second line when it is long, so none of it is hidden. Book and story titles on the shelves no longer break in the middle of a word. A title steps down a little on a narrow card instead. Words in a word list''s columns stay whole, in Cyrillic, Greek and every long-word list, on a phone and on a wide screen. The keys of a drill wrap between groups of letters, where they used to break at any point. The "Custom" hint in the typing bar and the hint in the Settings font box are no longer cut short.', 'live', '["accessibility","library","typing-test"]', NULL, NULL, 'release-282', 0, NULL, NULL, '2026-12-05T12:00:00.000Z', '2026-12-05T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-282' AND title = 'Whole words at every width');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-05T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-282' AND title = 'Whole words at every width' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'A unit after every number', 'The typing bar names what its numbers count: "15 30 60 120 seconds", "10 25 50 100 words", and "questions" on a quiz''s lengths. On the results card, raw speed now reads "362.40 wpm raw" in your own unit, like the speed above it. Each group of modifiers is read out as "28 modifiers", and the hint under the typing text now says "Esc end test". A game''s results say "Nothing typed" for accuracy when no key was typed, where they said "None". In Catch the Word, Caught and Missed read "3 words", and in Punctuation Storm, Cleared and Leaks read "3 fragments".', 'live', '["typing-test","settings","games"]', NULL, NULL, 'release-283', 0, NULL, NULL, '2026-12-05T12:00:00.000Z', '2026-12-05T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-283' AND title = 'A unit after every number');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-05T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-283' AND title = 'A unit after every number' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Back returns where you came from', 'The Back link on a quote, an idiom, a book, a story or a speech takes you to the page you came from when that page led you there, such as your search results, a list with its filters, or Home. It names that page, as in "Back to search". Opening a quote from the search and pressing its Back link used to land on the list of quotes, with an old search put back in the box. It now returns to your results, and with no earlier page it opens the list as it is, with no search in it. The Back link above the typing test follows the same rule. A quote, an idiom, a poem or a parable you started from the search returns to your results, and one you started from a list returns to that list with its filters.', 'live', '["library"]', NULL, NULL, 'release-284', 0, NULL, NULL, '2026-12-05T12:00:00.000Z', '2026-12-05T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-284' AND title = 'Back returns where you came from');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-05T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-284' AND title = 'Back returns where you came from' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'The reader holds its place', 'Opening a long book in the reader no longer makes the page jump. The chapter buttons used to sit under "Loading this chapter" and fall down the page when the text arrived. They now wait below the window until the text is there. The same holds when you press Read on a book''s page and the book opens in Zen.', 'live', '["library","accessibility"]', NULL, NULL, 'release-285', 0, NULL, NULL, '2026-12-05T12:00:00.000Z', '2026-12-05T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-285' AND title = 'The reader holds its place');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-05T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-285' AND title = 'The reader holds its place' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'problems', 'The dictionary stays put', 'The dictionary no longer jumps a moment after it opens. The first screen of entries used to slide up the page once it had loaded; it now stays where it is drawn.', 'live', '["library"]', NULL, NULL, 'release-286', 0, NULL, NULL, '2026-12-05T12:00:00.000Z', '2026-12-05T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-286' AND title = 'The dictionary stays put');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-05T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-286' AND title = 'The dictionary stays put' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'A quieter Library, with whole covers', 'The Library page no longer repeats the menu''s links under the shelves. Its shelves of covers and All books come first. A shelf of covers shows whole covers only, at every width. Before, the last cover at the edge was cut off in the middle of its title. A shelf moves by whole covers, whether you swipe it or use its arrows.', 'live', '["library","look-and-sound"]', NULL, NULL, 'release-287', 0, NULL, NULL, '2026-12-05T12:00:00.000Z', '2026-12-05T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-287' AND title = 'A quieter Library, with whole covers');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-05T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-287' AND title = 'A quieter Library, with whole covers' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Walls and floors for your quarters', 'Eight wallpapers and six floors are in the Supply Depot, for your quarters.', 'live', '["profiles"]', NULL, NULL, 'release-288', 0, NULL, NULL, '2026-12-05T12:00:00.000Z', '2026-12-05T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-288' AND title = 'Walls and floors for your quarters');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-05T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-288' AND title = 'Walls and floors for your quarters' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'problems', 'Silver Blaze''s race card', 'In "Silver Blaze," the race card lists its horses with their numbers again, 1 to 6, as the story prints them.', 'live', '["library"]', NULL, NULL, 'release-290', 0, NULL, NULL, '2026-12-05T12:00:00.000Z', '2026-12-05T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-290' AND title = 'Silver Blaze''s race card');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-05T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-290' AND title = 'Silver Blaze''s race card' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'A personal best, plainly', 'On the results card, New personal best has a line to itself, with how much you beat your old best under it, at every screen width. The effect you wear from the Supply Depot now plays through to its end on a new personal best. Before, a line that arrived a moment later on the card, such as your place or how many others set a best today, could cut it short.', 'live', '["typing-test"]', NULL, NULL, 'release-291', 0, NULL, NULL, '2026-12-05T12:00:00.000Z', '2026-12-05T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-291' AND title = 'A personal best, plainly');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-05T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-291' AND title = 'A personal best, plainly' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Pictures for the myths', 'Nearly every myth has a picture, an old painting, print, or drawing from the public domain. It shows at the top of the myth when you read it, and small beside its name on the list of myths. A story cut into parts shows the same picture on every part. Press a picture to see it larger. One line under it gives the work, the artist and the year, and the i beside it says why the picture is free to use. A page of credits lists every picture with its artist, its year and where it comes from. A print or a drawing sits on a light mat, so it keeps its paper in the dark theme.', 'live', '["library"]', NULL, NULL, 'release-293', 0, NULL, NULL, '2026-12-05T12:00:00.000Z', '2026-12-05T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-293' AND title = 'Pictures for the myths');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-05T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-293' AND title = 'Pictures for the myths' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Plainer library pages', 'The Word lists page shows where each list comes from in a small table: the list, its source and its license. The 1911 encyclopedia''s About box is three labeled lines: Source, Left out and How to use. The dictionary''s About box is set the same way.', 'live', '["library"]', NULL, NULL, 'release-294', 0, NULL, NULL, '2026-12-06T12:00:00.000Z', '2026-12-06T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-294' AND title = 'Plainer library pages');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-06T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-294' AND title = 'Plainer library pages' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Pages that hold still', 'In a Dialogue test, the passage no longer changes a moment after it appears. On a very small phone, the on-screen keyboard no longer jumps down while a test loads. After a mental math run on a phone, the speed and its words fit the results card. In your quarters, pressing Enter on a spot while the door is still opening now opens that spot''s choices. The License page says the same things in fewer words.', 'live', '["typing-test","profiles","accessibility"]', NULL, NULL, 'release-297', 0, NULL, NULL, '2026-12-06T12:00:00.000Z', '2026-12-06T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-297' AND title = 'Pages that hold still');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-06T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-297' AND title = 'Pages that hold still' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Your quarters keep your days', 'A calendar on the wall of your quarters marks the days you practiced this month. From the Bungalow up, today''s mission is pinned above your desk and ticked as you go.', 'live', '["profiles"]', NULL, NULL, 'release-299', 0, NULL, NULL, '2026-12-06T12:00:00.000Z', '2026-12-06T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-299' AND title = 'Your quarters keep your days');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-06T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-299' AND title = 'Your quarters keep your days' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Your bests on the shelf', 'From the Hut up, your best speed for each kind of test stands on the trophy shelf, in the places your trophies leave free. A ribbon marks your place in the book you are reading, and the library shelf has a link that opens it there.', 'live', '["profiles","library"]', NULL, NULL, 'release-300', 0, NULL, NULL, '2026-12-06T12:00:00.000Z', '2026-12-06T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-300' AND title = 'Your bests on the shelf');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-06T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-300' AND title = 'Your bests on the shelf' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'The keyboard teaches', 'The on-screen keyboard shows a mistake on the keys. The key you meant glows, and the key you pressed is outlined and gives a small shake. The keys where your index fingers rest carry a small bar, as on a real keyboard. On QWERTY they are F and J. On Dvorak, Colemak and the other layouts, the bars are on the keys that sit in the same places. Settings, Keyboard has a switch, Keep the keyboard still. A mistake then shows as a steady mark with no shake, and the next key does not pulse. A device set to reduce motion gets this without the switch. No light on the keyboard flashes more than three times a second, however fast you type.', 'live', '["typing-test","settings","accessibility"]', NULL, NULL, 'release-304', 0, NULL, NULL, '2026-12-06T12:00:00.000Z', '2026-12-06T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-304' AND title = 'The keyboard teaches');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-06T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-304' AND title = 'The keyboard teaches' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Two Samuel Butlers', 'Two English writers named Samuel Butler, the poet of *Hudibras* and the novelist of *Erewhon*, no longer share one page. Each has his own page on the authors list, with his own life and his own books and quotes. *Hudibras* and its quotes are credited to Samuel Butler (1612). *Erewhon*, *Erewhon Revisited*, *The Way of All Flesh* and his other quotes are credited to Samuel Butler (1835). An old link to the shared Samuel Butler page now asks which of the two you mean.', 'live', '["library"]', NULL, NULL, 'release-305', 0, NULL, NULL, '2026-12-06T12:00:00.000Z', '2026-12-06T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-305' AND title = 'Two Samuel Butlers');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-06T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-305' AND title = 'Two Samuel Butlers' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Your keyboard under your hands', 'The keyboard on your desk is drawn under the typing text and in the key map in Stats, in the layout you type on. Settings, Keyboard has a switch, Use the plain keyboard.', 'live', '["typing-test","stats","settings"]', NULL, NULL, 'release-306', 0, NULL, NULL, '2026-12-06T12:00:00.000Z', '2026-12-06T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-306' AND title = 'Your keyboard under your hands');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-06T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-306' AND title = 'Your keyboard under your hands' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'A pet for your quarters', 'When you build the Hut, you choose a first pet, free: a dog, a cat, a tortoise, a gecko or a fish. More pets are in the Supply Depot, and three are earned. Your pet sleeps at night and wakes in the day, in a bed you choose.', 'live', '["profiles"]', NULL, NULL, 'release-308', 0, NULL, NULL, '2026-12-06T12:00:00.000Z', '2026-12-06T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-308' AND title = 'A pet for your quarters');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-06T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-308' AND title = 'A pet for your quarters' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'problems', 'Whole quotes, and a book page that holds still', 'On a phone, a book page no longer shifts while it loads: the way back, the caption under the text, and the controls under them stay where they are. An author''s page shows each of their quotes whole, never cut short. It shows their shortest few, and the link under them opens all of them.', 'live', '["typing-test","library"]', NULL, NULL, 'release-309', 0, NULL, NULL, '2026-12-06T12:00:00.000Z', '2026-12-06T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-309' AND title = 'Whole quotes, and a book page that holds still');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-06T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-309' AND title = 'Whole quotes, and a book page that holds still' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'The keyboard lets go', 'The on-screen keyboard''s labels now fade as you learn. A key goes blank once Stats shows you have learned it, and its label comes back if you start to miss it. Settings, Keyboard, Key labels can turn this off. Settings, Keyboard has a switch, Hide the keyboard while I type. The keyboard goes out of sight with your first key, comes back when you make a mistake, and goes again after two seconds without one. The text never moves. After a test, Details shows the keys where you slowed or slipped on a small keyboard. The warmer the key, the more it cost you, and a dashed edge means you missed it. The same keys are listed in words with it. Every label that shows is as easy to read as ever. A label is on a key or it is gone; none is half faded. A best on the trophy shelf of someone''s quarters shows its speed the same way as everywhere else on the site.', 'live', '["typing-test","settings","accessibility"]', NULL, NULL, 'release-312', 0, NULL, NULL, '2026-12-06T12:00:00.000Z', '2026-12-06T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-312' AND title = 'The keyboard lets go');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-06T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-312' AND title = 'The keyboard lets go' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'The workbench', 'The workbench, at Build your keyboard in Settings, Keyboard. Your keyboard is shown large with a line under it to type on, and every change is kept at once, with Undo. Choose the keyboard''s form, where each legend sits and how big it is, Shift marks, how a key feels (linear, tactile or clicky) and how far it goes down, and a quiet light: steady, glow on press, a trail, or the next key, in a color you pick. Keep up to six builds, each with a name from a list, and type on the one you choose. The keyboard under your typing text is drawn from it. Where a build chooses something, the build wins. Where it does not, Settings still decides, as before.', 'live', '["typing-test","settings"]', NULL, NULL, 'release-313', 0, NULL, NULL, '2026-12-06T12:00:00.000Z', '2026-12-06T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-313' AND title = 'The workbench');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-06T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-313' AND title = 'The workbench' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Your keyboard''s sound', 'Your keyboard is a key sound now, in Settings, Sound. It sounds the way your build feels: a smooth press for linear, a soft bump for tactile, a bright click for clicky. The space bar, Enter, Shift and Backspace sound deeper, with a faint rattle, and every key is pitched a little differently, so a line never sounds like one recording. The case of the keyboard on your desk colors the tone. Walnut is warm and low, metal is brighter with a short ring, and acrylic is bright and hollow. Each key makes a quieter sound as it comes up. Sound as a key comes up, in Settings, Sound, turns it off. On a phone that buzzes, each feel has its own short buzz for every key, when Buzz on a mistake is on. The workbench plays the sound of the build you are making as you type on its line, when Sound is on.', 'live', '["typing-test","settings"]', NULL, NULL, 'release-314', 0, NULL, NULL, '2026-12-06T12:00:00.000Z', '2026-12-06T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-314' AND title = 'Your keyboard''s sound');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-06T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-314' AND title = 'Your keyboard''s sound' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'One cursor choice', 'Cursor style in Settings lists the cursors you own from the Supply Depot, in a group of their own. A cursor is one choice, whichever place you make it. The one you wear from the Supply Depot shows as chosen in Cursor style, and one chosen there shows as worn in the Depot. Choosing a cursor style in Settings no longer leaves a Supply Depot cursor drawn over it.', 'live', '["settings","look-and-sound"]', NULL, NULL, 'release-315', 0, NULL, NULL, '2026-12-06T12:00:00.000Z', '2026-12-06T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-315' AND title = 'One cursor choice');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-06T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-315' AND title = 'One cursor choice' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'problems', 'Service reaches every race and call', 'A race against a shared run that you start over, leave, or close the page on now counts the typing you did toward Service, as any other run does. It is counted once. A race against a shared run now shows the Service milestone line on its results card when it earns one. Time spent typing calls in the 911 dispatcher now counts in the time typed that Stats shows, so Stats, Service and your daily goal agree.', 'live', '["stats","compete","typing-test"]', NULL, NULL, 'release-317', 0, NULL, NULL, '2026-12-06T12:00:00.000Z', '2026-12-06T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-317' AND title = 'Service reaches every race and call');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-06T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-317' AND title = 'Service reaches every race and call' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'A test is never cut short by an update', 'The first visit after the site is updated no longer reloads the page, so a test you begin as the page opens is no longer replaced by a new one. A page left open from before an update still moves to the new version, but never in the middle of a test; it waits until you leave the tab.', 'live', '["typing-test"]', NULL, NULL, 'release-320', 0, NULL, NULL, '2026-12-06T12:00:00.000Z', '2026-12-06T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-320' AND title = 'A test is never cut short by an update');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-06T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-320' AND title = 'A test is never cut short by an update' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Lights, all of them', 'Three more free lights. Breathing swells and fades. Finger zones gives each finger its own color. Heat warms the keys you miss most, from your own stats. Three lights in the Supply Depot. Ripple sends a ring out from each key you press, Wave drifts two colors across the board, and Color cycle turns slowly through colors. The workbench lists them with their price until they are yours. Lights while you type, in Settings, Keyboard. At first only the gentle lights play during a test, and any other rests on Steady until the test ends. Choose Effects and every light plays. An underglow, an edge light under the case, in a color you choose. It starts off, and during a test it stays steady unless you choose Effects. The workbench has a Fn key. Hold it, or turn on Show the settings keys, and keys 1 to 8 dim or brighten the light, step to the light before or after, change the volume, and turn the sound off or on. A 75 percent keyboard on your desk adds a knob for the volume. Neither the knob nor the Fn key works during a test. Nothing on the keyboard flashes more than three times a second, at any speed. With reduced motion, Ripple, Wave, Breathing and Color cycle show one still picture.', 'live', '["typing-test","look-and-sound","accessibility"]', NULL, NULL, 'release-322', 0, NULL, NULL, '2026-12-06T12:00:00.000Z', '2026-12-06T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-322' AND title = 'Lights, all of them');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-06T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-322' AND title = 'Lights, all of them' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Unique keyboards', 'Three Unique keyboards in the Supply Depot, 400 GuerillaCoin each, with something alive in each one. Daylight takes its lights from the time of day on your own clock: a cool dawn, a bright day, a warm dusk, a dim night. They change slowly. The carriage typewriter has a carriage that moves along as you type and returns at the end of a line. It rings a soft bell if Sound is on. The rhythm board has an edge light that beats with your keys. It beats more quickly as you type faster, and never faster than a beat and a half a second. Put one on your desk, and it plays in the workbench. Under the typing text it plays when Lights while you type is set to Effects, and rests otherwise. Three keyboard things you earn and never buy. Gold keycaps come with clearing every lesson, a keyboard with a 100-day streak, and the Afterglow light with a spotless run at 80 wpm. The Supply Depot says how to earn each. Nothing on the keyboard flashes more than three times a second. With reduced motion, each of the three holds one still picture.', 'live', '["look-and-sound","typing-test","accessibility"]', NULL, NULL, 'release-326', 0, NULL, NULL, '2026-12-07T12:00:00.000Z', '2026-12-07T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-326' AND title = 'Unique keyboards');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-07T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-326' AND title = 'Unique keyboards' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'A door to the workbench in your quarters', 'Press the keyboard on the desk in your quarters and its sheet has Build your keyboard, which opens the workbench. The Keyboards part of the Supply Depot ends with Build your keyboard, which opens the workbench. The workbench is free.', 'live', '["profiles","look-and-sound"]', NULL, NULL, 'release-328', 0, NULL, NULL, '2026-12-07T12:00:00.000Z', '2026-12-07T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-328' AND title = 'A door to the workbench in your quarters');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-07T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-328' AND title = 'A door to the workbench in your quarters' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Easier to tap', 'Article titles in the 1911 encyclopedia, the link to an article''s source, and the link on Ranks before your first rank are each easier to tap, at least 44 pixels tall, with nothing on the page moved. In a spelling quiz, Say it again is a full-size button.', 'live', '["library","typing-test","compete","accessibility"]', NULL, NULL, 'release-330', 0, NULL, NULL, '2026-12-07T12:00:00.000Z', '2026-12-07T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-330' AND title = 'Easier to tap');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-07T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-330' AND title = 'Easier to tap' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'The longest books, lighter', 'A book with many chapters sends the list of their names once, not twice, so the longest books open sooner. Bierce''s poems, with 929 chapters, are about a fifth lighter.', 'live', '["library"]', NULL, NULL, 'release-332', 0, NULL, NULL, '2026-12-07T12:00:00.000Z', '2026-12-07T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-332' AND title = 'The longest books, lighter');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-07T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-332' AND title = 'The longest books, lighter' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Typing without lag', 'At a fast pace the cursor, the ghost cursor and the letters fell behind on slower computers. The timer and the progress line no longer redraw the test when nothing on them has changed. With a long history, each key read the whole profile twice to ask whether background sound should start. It reads it once, until something changes. The cursor''s glide is shorter at every speed, so the cursor lands on each letter before the next key, even inside a fast word.', 'live', '["typing-test","look-and-sound"]', NULL, NULL, 'release-333', 0, NULL, NULL, '2026-12-07T12:00:00.000Z', '2026-12-07T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-333' AND title = 'Typing without lag');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-07T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-333' AND title = 'Typing without lag' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'The cursor rides higher, and Type this page finds your place', 'In a book, your own texts, and the other modes that fill the page, the page now scrolls to keep the cursor''s line just above the middle of the screen, where it used to ride near the bottom. Your eyes stay level, and more of the coming text shows below. On a book''s page, Type this page now starts at the very character where you stopped on that page, as Continue does, even when you were typing a paragraph on its own.', 'live', '["typing-test","library"]', NULL, NULL, 'release-334', 0, NULL, NULL, '2026-12-07T12:00:00.000Z', '2026-12-07T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-334' AND title = 'The cursor rides higher, and Type this page finds your place');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-07T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-334' AND title = 'The cursor rides higher, and Type this page finds your place' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Grades and new insignia', 'Your rank has a new insignia, drawn as a keycap, with pips under it that show your grade inside the rank. Five grades above Legend: Legend I from 170 wpm, Legend II from 185, Legend III from 200, Legend IV from 220, and Legend V from 250. You earn each as you earn any rank, with ten runs, and you keep it. Legend now covers levels 32 to 34, so there is more to reach beyond it. Every size of the insignia is drawn for that size, so it stays sharp beside a name, on a card, and on the Ranks page. Your rank has its own line above your name on You, on a public page, and in the picture menu. Your rank card on the Ranks page says less: your level and speed, and how far the next rank is. What the ten runs are, and the rest of how ranks work, is under the information buttons. The You page''s speed card says only the last 30 days, and the streak card no longer repeats itself.', 'live', '["profiles","stats"]', NULL, NULL, 'release-336', 0, NULL, NULL, '2026-12-07T12:00:00.000Z', '2026-12-07T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-336' AND title = 'Grades and new insignia');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-07T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-336' AND title = 'Grades and new insignia' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Things outside the new Field quarters', 'In Field quarters, the Bungalow and Field headquarters now show what you place outside: a door, a bell, a weather vane, a solar panel, a dish, a birdhouse, a fire ring, a mailbox, a bike, a rain barrel, a swing, or a sign. Things on the outside stand where nothing hides them, and each spot can be reached with a finger on a phone.', 'live', '["profiles"]', NULL, NULL, 'release-338', 0, NULL, NULL, '2026-12-07T12:00:00.000Z', '2026-12-07T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-338' AND title = 'Things outside the new Field quarters');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-07T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-338' AND title = 'Things outside the new Field quarters' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'problems', 'Cursors that fit every font', 'Every cursor now stands as tall as the letters and lines up with them in every typing font, at every text size and on a phone. The Supply Depot''s drawn cursors, such as the pencil, and the ghost cursor follow the same fit.', 'live', '["typing-test","look-and-sound"]', NULL, NULL, 'release-339', 0, NULL, NULL, '2026-12-07T12:00:00.000Z', '2026-12-07T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-339' AND title = 'Cursors that fit every font');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-07T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-339' AND title = 'Cursors that fit every font' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Your art takes the main room''s wall', 'Your art now hangs over the desk in the main room, twice as wide and twice as tall as before, from the Hut to Field headquarters. A picture light above it glows at dusk and at night. Every frame is drawn at the new size, and the art still changes without a fade. The main room''s back window moves to the south wall, and Field headquarters has no back window, inside or out. The shelf, the lamp, and the things on the wall move along the wall to make room.', 'live', '["profiles"]', NULL, NULL, 'release-340', 0, NULL, NULL, '2026-12-07T12:00:00.000Z', '2026-12-07T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-340' AND title = 'Your art takes the main room''s wall');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-07T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-340' AND title = 'Your art takes the main room''s wall' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Quieter library pages', 'The library''s lists, a book''s page, Drills, Lessons, Training and the workbench say less around the texts. What explained a page now sits behind its information button. A book''s description is behind About this book in its details, so its page opens on the title, the bar, Type and Read. A book''s chapter list folds away until you have a place kept in it. A drill''s row shows its name, its kind and its keys, with a line under it only where the line tells you something more. Typing times are explained once, in each page''s information window, and not above every list. The workbench no longer prints a line after every change. A screen reader still hears each one, and an error still shows.', 'live', '["library","lessons","typing-test","accessibility"]', NULL, NULL, 'release-341', 0, NULL, NULL, '2026-12-07T12:00:00.000Z', '2026-12-07T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-341' AND title = 'Quieter library pages');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-07T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-341' AND title = 'Quieter library pages' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'A chart in Chart, and more to compare', 'The run''s chart is in the Chart section of More about this run, where it was missing. It is larger there, and still marks your speed, your raw speed and your mistakes. Raw speed and consistency sit under it. Compared with you puts this run beside your personal best for the same test, such as "3.20 wpm under your best of 101.60", or how far it beat your old best. It also shows your recent average. Speed and accuracy each get a line and a small bar from your lowest to your highest of the last 10 runs of that test, with a mark for the average and one for this run. It needs three earlier runs. Replay moved to This run, with the rest of the run''s details. Lines such as your balance and your service points start at the left edge of their section, as the rest of each row does, and a coin sits level with the words beside it. The card no longer repeats where a word list''s words come from. Each list''s own page names its source and license. The Chart switch under Parts in Settings is gone, since the chart is in More about this run. Its lines, smoothing and height stay under Chart. The sentence in the offer of an account is centered, like the title and the buttons. In a source line, a semicolon or period after a link stays on the line with the link''s icon.', 'live', '["typing-test","stats"]', NULL, NULL, 'release-343', 0, NULL, NULL, '2026-12-08T12:00:00.000Z', '2026-12-08T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-343' AND title = 'A chart in Chart, and more to compare');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-08T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-343' AND title = 'A chart in Chart, and more to compare' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Field quarters, outside at every step', 'In Field quarters, the Tent, the Hut, and the Lodge have their new outside, as the Bungalow and Field headquarters do: the Tent a camp in a clearing, the Hut a small fenced yard, and the Lodge a fuller yard with a woodpile and a split-rail fence. What you place outside, from a door to a swing, now shows at every Field step.', 'live', '["profiles"]', NULL, NULL, 'release-345', 0, NULL, NULL, '2026-12-08T12:00:00.000Z', '2026-12-08T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-345' AND title = 'Field quarters, outside at every step');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-08T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-345' AND title = 'Field quarters, outside at every step' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Totals that count up', 'Achievements have a mark of their own, a brass medal on a short olive ribbon. It stands beside the count of achievements a run earned, in place of the award. Earned, in More about this run, shows each total the run added to: your coins, your XP with your level''s bar, your service points for all time and this week, and your achievements, with the new ones named. Each total in Earned counts up to its new figure once, with what the run added beside it. Point at a total for its words, such as where your coins came from. The time you typed today shows in small type under the run''s time, in every layout of the card. The card is tidier. The Daily''s picture is no longer on it, and Share still makes it and sends it. This run no longer has a Time row. A run''s speed is the same everywhere: the card, the Daily''s picture, the run''s video, your personal bests, and Stats. A run now keeps its speed to two decimals, so 82.16 wpm no longer reads 82.20 in one place.', 'live', '["typing-test","stats","sharing"]', NULL, NULL, 'release-346', 0, NULL, NULL, '2026-12-08T12:00:00.000Z', '2026-12-08T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-346' AND title = 'Totals that count up');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-08T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-346' AND title = 'Totals that count up' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'The Treehouse village and the Houseboat, outside', 'The Treehouse village and the Houseboat have their new outside at every step, from the Platform to the Treetop village and from the Raft to the Paddle steamer, by day and by night, under the same sky as Field quarters. What you place outside shows on both, with the boat''s yard things on its pier.', 'live', '["profiles"]', NULL, NULL, 'release-347', 0, NULL, NULL, '2026-12-08T12:00:00.000Z', '2026-12-08T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-347' AND title = 'The Treehouse village and the Houseboat, outside');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-08T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-347' AND title = 'The Treehouse village and the Houseboat, outside' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'The Mountain cabin and the Desert outpost, outside', 'The Mountain cabin and the Desert outpost have their new outside at every step, from the Lean-to to the Summit station and from the Desert tent to the Oasis fort, by day and by night, under the same sky as the Treehouse village. What you place outside shows on both. The Treehouse village and the Houseboat now show the step you have built as soon as you build it, not the first step until the page is loaded again. On the Treehouse village and the Houseboat, the things on the roof and by the door are no longer hidden behind the drawing.', 'live', '["profiles"]', NULL, NULL, 'release-348', 0, NULL, NULL, '2026-12-08T12:00:00.000Z', '2026-12-08T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-348' AND title = 'The Mountain cabin and the Desert outpost, outside');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-08T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-348' AND title = 'The Mountain cabin and the Desert outpost, outside' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Missions on the results card', 'More about this run has a Missions section, after Earned, when a run moved a mission forward. Each mission has its name and figures in the words the Missions page uses, "Type for 60 minutes" and "40 of 60 minutes", a bar that shows this run''s part, and a "+1". A mission that is close says "2 to go". Under the nearest one, a link starts the run that finishes it: "Take a 2-minute test", "Type a quote at 95% accuracy" or "Play Typing Golf". It opens that one run and changes none of your settings. The first run that finishes a day''s daily mission says "Tuesday''s campaign day done." Settings, under After a run, can hide the Missions section like the others. On Missions, This week and This month and their coin amounts line up with Today and This week''s campaign.', 'live', '["typing-test","profiles"]', NULL, NULL, 'release-350', 0, NULL, NULL, '2026-12-09T12:00:00.000Z', '2026-12-09T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-350' AND title = 'Missions on the results card');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-09T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-350' AND title = 'Missions on the results card' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'problems', 'Books and Today hold still', 'A book you have begun shows its list of chapters as the page opens, so the text no longer jumps down a moment later. On Today, the line for what happened on this day keeps room for its second line, so the list no longer grows when the day''s speech appears. The link preview for a drill shows the first words you will type.', 'live', '["library"]', NULL, NULL, 'release-352', 0, NULL, NULL, '2026-12-09T12:00:00.000Z', '2026-12-09T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-352' AND title = 'Books and Today hold still');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-09T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-352' AND title = 'Books and Today hold still' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Achievements in families', 'Achievements are grouped into families, such as Speed, Streaks and habits, Library and Games. Each family is one row that stays closed until you open it, with how many you have earned, like 9/28. Achievements that count the same thing, such as speed or runs, are one card of three lines: its name and count, a mark for every tier, and the next tier with how far you are, like 68/70. Hover or focus its name to see the tier you reached and the day. Next up shows the three goals you are nearest to. Until you earn something, it shows three first goals. Hidden achievements you have not earned yet are one line that says how many are left. Each one shows its name and what it asked for when you earn it. An achievement is one line, with a check when earned. What it asks for and the day you earned it are in its tooltip, and a screen reader reads them out in words. The Earned section of More about this run shows one line for each ladder a run climbed, at the highest tier it reached, like "Speed in a test: 150 wpm". It shows three lines at most, then "and 4 more", a link to Achievements. In an open family, the achievements you have not earned yet are one row, "15 to earn", that opens to the list.', 'live', '["stats","profiles"]', NULL, NULL, 'release-353', 0, NULL, NULL, '2026-12-09T12:00:00.000Z', '2026-12-09T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-353' AND title = 'Achievements in families');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-09T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-353' AND title = 'Achievements in families' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Quieter typing and You pages', 'Games shows each game by its name and your best. What a game is about opens when you point at its name or tab to it. Missions have short names, "Star Shooter, 2 rounds" and "Type 10 minutes". The longer wording is in each row''s tip. Each count reads "0/2", and a screen reader says it in full. Swap mission is one shuffle button at the top of each mission. Test rules, the results card, the Depot, Stats and Quarters keep their small print in tips. A reports page with nothing in it waits until it has something. Settings keeps a list at the right of its name on one line, even when the name is long. You has no "Optional" beside Sign in, and its first group is called News.', 'live', '["typing-test","games","stats","profiles"]', NULL, NULL, 'release-354', 0, NULL, NULL, '2026-12-09T12:00:00.000Z', '2026-12-09T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-354' AND title = 'Quieter typing and You pages');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-09T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-354' AND title = 'Quieter typing and You pages' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'A finishing test the exact length, and a coin on the supply drop', 'The supply drop shows its coin and the number of coins it brought, above the open crate. Each number under the crate starts with a plus, since it is what this run added. The numbers under the crate are underlined one at a time, the one you point at or have focused. When a mission is nearly done, its link opens a test for exactly the time you have left. Three minutes to go is a 3-minute test, and 2 minutes 40 seconds to go is a 2-minute 40-second test. It changes none of your settings. The Missions heading on the results card is just the word, like Earned and the other headings, with no target icon.', 'live', '["typing-test","compete"]', NULL, NULL, 'release-357', 0, NULL, NULL, '2026-12-09T12:00:00.000Z', '2026-12-09T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-357' AND title = 'A finishing test the exact length, and a coin on the supply drop');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-09T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-357' AND title = 'A finishing test the exact length, and a coin on the supply drop' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Settings names on one line', 'Settings shows each name and its choice on one line on a phone. A choice such as a sound or a word list reads as a short word, and its full wording shows when you point at it. The difficulty note is an information button beside its heading. The Library report in Stats names its first figure Books. The Service line over the bar reads "1,800 points to +20 coins."', 'live', '["settings","stats"]', NULL, NULL, 'release-359', 0, NULL, NULL, '2026-12-09T12:00:00.000Z', '2026-12-09T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-359' AND title = 'Settings names on one line');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-09T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-359' AND title = 'Settings names on one line' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Achievement sets on one card', 'Achievements you collect one by one, such as the course stages, the kinds of drill, or a first of each kind of text, are one card each in their family, with a count like 4/15, a slim bar, a small mark for each, and the next one named. Hover, focus or tap a mark on such a card to see its name, what it asks for, and the day you earned it. A screen reader reads each mark in words. Two challenge achievements read "a accuracy" and "a endurance". They now say "an".', 'live', '["stats","profiles"]', NULL, NULL, 'release-360', 0, NULL, NULL, '2026-12-09T12:00:00.000Z', '2026-12-09T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-360' AND title = 'Achievement sets on one card');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-09T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-360' AND title = 'Achievement sets on one card' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'problems', 'Ready to type at once', 'With Reduce motion on, a quiz such as Capitals and the endless runs such as pi now put the cursor in the answer box as they open, so you can start typing without a click.', 'live', '["typing-test","accessibility"]', NULL, NULL, 'release-361', 0, NULL, NULL, '2026-12-09T12:00:00.000Z', '2026-12-09T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-361' AND title = 'Ready to type at once');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-09T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-361' AND title = 'Ready to type at once' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'A tidier room in your quarters', 'In Arrange, press or tap a thing to hold it, then press again where it goes. While you hold it, the Turn, Set down, and Put back buttons show, and R or the mouse wheel turns it. A thing you drag no longer disappears while you hold it. Where it does not fit, its squares show red. A pet''s bed, which looks the same from every side, shows no Turn button. The wood stove keeps its pipe from every side, no brass cap floats above it, and its fire burns from dusk with its glow on the fire, not on the wall above. Your art, your picture, the calendar, and the shelves on a wall no longer stand in the middle of the room when you turn it so that wall is low, and they hang on walls you can see. The library ladder leans on the bookcase and moves with it. A hanging lantern hangs on a wall, or in the Tent from the ridge, and no longer floats just above the floor. A light on a wall stays on the wall and clear of the things beside it. A pet''s bed keeps to its own squares, so it no longer lies over the thing beside it. A thing in front is always drawn in front of a thing behind it. When you turn the room, the gorilla still looks the way it was going.', 'live', '["profiles"]', NULL, NULL, 'release-365', 0, NULL, NULL, '2026-12-09T12:00:00.000Z', '2026-12-09T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-365' AND title = 'A tidier room in your quarters');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-09T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-365' AND title = 'A tidier room in your quarters' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'A tidier results card, and its settings', 'In Settings, under Results card, a name beside a list no longer breaks into single letters on a phone. Layout and Chart smoothing offer short names, and the guide says what each one means. A changed setting no longer shows a dot like a stray bullet before its name. Reset beside it marks the change. A part of the card with Reset keeps its name on one line, and its arrows and switch stay in line with the others. The preview in Settings is drawn the way the card is, so it shows the card you will see, and every switch changes it. The XP change on the card sits in the middle with everything else, and says the XP you gained only once. In More about this run, a service total that is the same all time and this week shows once, and "Keys that slowed you down" stays on one line.', 'live', '["typing-test","settings"]', NULL, NULL, 'release-366', 0, NULL, NULL, '2026-12-09T12:00:00.000Z', '2026-12-09T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-366' AND title = 'A tidier results card, and its settings');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-09T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-366' AND title = 'A tidier results card, and its settings' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'A menu that fits the hand', 'On a phone, the menu your picture opens is a sheet as tall as what it holds, rising from the bottom, so its rows and Close are near your thumb. It used to fill the screen. On a phone, drag the sheet down by its top to close it. Close, a press outside it, and Escape close it too. On a phone, Settings and Sound open in the sheet''s own place, with a way back, not as a second sheet on top. The menu closes with a short motion, and at once if you ask for reduced motion. In the menu, the arrow keys move by what you see: Up and Down within a column, Left and Right between columns. Left and Right also move between the columns of a section''s list in the header.', 'live', '["profiles","accessibility"]', NULL, NULL, 'release-370', 0, NULL, NULL, '2026-12-09T12:00:00.000Z', '2026-12-09T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-370' AND title = 'A menu that fits the hand');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-09T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-370' AND title = 'A menu that fits the hand' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Search in one step', 'Pressing <kbd>/</kbd> opens search at once, ready for your words. It used to open the menu first, and the menu gave way to search at your first letter. Search in the menu your picture opens is one press: it opens search itself. On a wide screen, Search has a button of its own at the top of every page, beside your picture.', 'live', '["help","accessibility"]', NULL, NULL, 'release-371', 0, NULL, NULL, '2026-12-09T12:00:00.000Z', '2026-12-09T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-371' AND title = 'Search in one step');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-09T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-371' AND title = 'Search in one step' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Your quarters fill the window', 'Your quarters fill the whole window, outside and in, with the sky of the hour behind them. Leave, Step outside, Help, and More sit in a bar along the top. Look around lists what is in the room you stand in. Choose a thing and your gorilla walks to it. L opens it from the keyboard. A small room, such as the Tent, grows to fill the window, and a large one lets you walk to its far side. On a phone, the bar takes one row and leaves the rest of the screen to your room. Your quarters open faster on a slow phone.', 'live', '["profiles"]', NULL, NULL, 'release-374', 0, NULL, NULL, '2026-12-10T12:00:00.000Z', '2026-12-10T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-374' AND title = 'Your quarters fill the window');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-10T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-374' AND title = 'Your quarters fill the window' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Play opens Games, You fits the window, and the Library remembers your book', 'Play opens Games itself, with every game, its modes, and your bests. It used to open a plain list of the same games first. Missions has a row at the top of Games. On a wide screen, the You page lays its groups out in three columns, so all of it is in view. The Library''s page opens with Continue, a row that names the book you typed in last and have not finished, and opens it. It shows from your second visit after you begin a book, and is gone when there is nothing to continue.', 'live', '["games","profiles","library"]', NULL, NULL, 'release-375', 0, NULL, NULL, '2026-12-10T12:00:00.000Z', '2026-12-10T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-375' AND title = 'Play opens Games, You fits the window, and the Library remembers your book');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-10T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-375' AND title = 'Play opens Games, You fits the window, and the Library remembers your book' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Your gorilla in the room''s own view', 'Your gorilla walks your quarters in the room''s own view, facing the way it goes, with its bandana and its G board. When you carry a thing in Arrange, your gorilla stands on its feet and holds out its arms.', 'live', '["profiles"]', NULL, NULL, 'release-377', 0, NULL, NULL, '2026-12-10T12:00:00.000Z', '2026-12-10T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-377' AND title = 'Your gorilla in the room''s own view');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-10T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-377' AND title = 'Your gorilla in the room''s own view' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Four quieter titles', 'Dictation, Endurance, and Strength in Numbers have no line under their titles. The line is the first thing in the window the information button opens. A game''s start screen shows its title, its modes, and Start. The game''s goal is the first line behind the information button, above the way to How to play.', 'live', '["games","look-and-sound"]', NULL, NULL, 'release-379', 0, NULL, NULL, '2026-12-10T12:00:00.000Z', '2026-12-10T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-379' AND title = 'Four quieter titles');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-10T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-379' AND title = 'Four quieter titles' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Your level, in brass', 'On You, your level is a brass key under your name, and a week typed at another rank''s pace shows that rank''s insignia with an arrow, up or down. Hover or focus either for its words. Your picture at the top of your menu opens Everything in You, and the menu no longer lists it a second time.', 'live', '["profiles"]', NULL, NULL, 'release-382', 0, NULL, NULL, '2026-12-10T12:00:00.000Z', '2026-12-10T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-382' AND title = 'Your level, in brass');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-10T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-382' AND title = 'Your level, in brass' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Walk into the Supply Depot', 'The Supply Depot''s door on the green opens into its hall. The browser''s Back takes you out again, to where you stood on the green. The hall has a stand for each group the Depot sells, from hats and flags to keyboards, furniture, and kinds. Each stand has its name on a sign, and walking up to one says how many things it has on sale. Press Enter at a stand, or press the stand itself, to see what it holds. Find a thing by name or by grade, and press its card to see it and buy it. Back returns to the stand. The counter by the door searches every stand at once. The showroom stands real things for your quarters on its mats, a new choice each day. Walk up to one to hear its name, grade, and price, and press Enter to buy it. What you buy waits in your cache. Places and Look around work in the hall as they do on the green. Look around lists every stand and every thing in the showroom, and walks you to the one you choose.', 'live', '["profiles"]', NULL, NULL, 'release-384', 0, NULL, NULL, '2026-12-10T12:00:00.000Z', '2026-12-10T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-384' AND title = 'Walk into the Supply Depot');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-10T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-384' AND title = 'Walk into the Supply Depot' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Walk into Guerilla Central', 'Guerilla Central''s door on the green opens into the headquarters. The browser''s Back takes you out again, to its door on the green. The mission board hangs on the north wall. Walk up to it to hear today''s mission, and press Enter, or press the board itself, to see all your missions. Each task links to where it is done. The map room shows this week''s campaign, and its operation when the week has one, with a way to the challenges. A pennant hangs on the rail beside the board for each day of this week''s campaign you have done. Places and Look around work in Guerilla Central as they do on the green and in the Supply Depot.', 'live', '["profiles"]', NULL, NULL, 'release-387', 0, NULL, NULL, '2026-12-10T12:00:00.000Z', '2026-12-10T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-387' AND title = 'Walk into Guerilla Central');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-10T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-387' AND title = 'Walk into Guerilla Central' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'problems', 'The whole cursor on phones too', 'The cursor shows whole before you start typing, on phones too.', 'live', '["typing-test"]', NULL, NULL, 'release-389', 0, NULL, NULL, '2026-12-10T12:00:00.000Z', '2026-12-10T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-389' AND title = 'The whole cursor on phones too');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-10T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-389' AND title = 'The whole cursor on phones too' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'problems', 'Achievements open at the top', 'A link to Achievements opens Achievements at its top, not partway down at the families.', 'live', '["stats"]', NULL, NULL, 'release-390', 0, NULL, NULL, '2026-12-10T12:00:00.000Z', '2026-12-10T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-390' AND title = 'Achievements open at the top');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-10T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-390' AND title = 'Achievements open at the top' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'problems', 'Missions open faster', 'The Missions page opens faster and holds still while it loads. Before you have a usual speed, a mission no longer shows "Finish 1 run" beside another task to finish runs. The task keeps its own name, and any run still counts for it.', 'live', '["games","profiles"]', NULL, NULL, 'release-391', 0, NULL, NULL, '2026-12-10T12:00:00.000Z', '2026-12-10T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-391' AND title = 'Missions open faster');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-10T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-391' AND title = 'Missions open faster' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Each myth whole', 'Each myth is one entry, typed whole, where some were split into parts. A long one keeps your place, so you can stop and come back. Myths that were left off the list, such as Phaeton, Diana and Actaeon, and Morte d’Arthur, are on it now. A link to a part, and a place you saved in one, now open the whole myth at that spot. The typing page keeps up better with your keys on a long text.', 'live', '["library"]', NULL, NULL, 'release-392', 0, NULL, NULL, '2026-12-10T12:00:00.000Z', '2026-12-10T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-392' AND title = 'Each myth whole');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-10T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-392' AND title = 'Each myth whole' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'The gorilla has the logo''s face', 'The gorilla who walks in your quarters and on the green has the logo''s face: the broad muzzle, the brow over two eyes, the wide nostrils, and the long smile. Its bandana sits higher on its forehead, as the logo''s does.', 'live', '["profiles","look-and-sound"]', NULL, NULL, 'release-394', 0, NULL, NULL, '2026-12-10T12:00:00.000Z', '2026-12-10T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-394' AND title = 'The gorilla has the logo''s face');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-10T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-394' AND title = 'The gorilla has the logo''s face' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Your books and Stats open quickly', 'Stats opens in about half the time it took with a year of runs behind it, and it no longer jumps as its figures fill in. The books of your coins and your service points open sooner, and the Service book holds still as it fills in.', 'live', '["stats","profiles"]', NULL, NULL, 'release-395', 0, NULL, NULL, '2026-12-10T12:00:00.000Z', '2026-12-10T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-395' AND title = 'Your books and Stats open quickly');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-10T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-395' AND title = 'Your books and Stats open quickly' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'A quieter room in your quarters', 'Your quarters and the places of GuerillaTown show the picture and a few small buttons, with no lines of words over them. How the room works is in More, under How quarters work, and in the guide. Your quarters open on their drawing, never on a flat picture first, and a thing you hold moves with your finger and stays in view until you set it down.', 'live', '["profiles"]', NULL, NULL, 'release-396', 0, NULL, NULL, '2026-12-10T12:00:00.000Z', '2026-12-10T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-396' AND title = 'A quieter room in your quarters');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-10T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-396' AND title = 'A quieter room in your quarters' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Things you hold in your quarters follow your hand', 'In your quarters, a thing you hold in Arrange glides with your finger or the mouse, and the squares where it will land show beneath it, green where it fits and red where it does not. Outside your quarters in the dark theme, the drawing no longer sits on a dark band across the screen.', 'live', '["profiles"]', NULL, NULL, 'release-399', 0, NULL, NULL, '2026-12-10T12:00:00.000Z', '2026-12-10T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-399' AND title = 'Things you hold in your quarters follow your hand');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-10T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-399' AND title = 'Things you hold in your quarters follow your hand' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'A new header, and You in the bar', 'On a phone, You is the last tab of the bar at the foot of the screen. Press it to open your menu, where your thumb already is. On a phone, Search has a button of its own at the top of every page. The bar floats above the foot of the page, with the page showing softly through it. The tab you are on has a tint around the whole tab. On a wide screen the sections sit together in one rounded strip, and Search is a field that shows its key, the slash. The header lets the page show softly through it as you scroll. If your device asks for less transparency, the header and the bar are solid. While you type on a phone, the bar steps aside and your picture comes back to the top of the page, exactly where Search stood, so your menu and its sound switch stay in reach.', 'live', '["look-and-sound","accessibility"]', NULL, NULL, 'release-400', 0, NULL, NULL, '2026-12-10T12:00:00.000Z', '2026-12-10T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-400' AND title = 'A new header, and You in the bar');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-10T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-400' AND title = 'A new header, and You in the bar' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'problems', 'Small fixes in Stats and typing', 'Stats hides the Lessons section until you have taken a lesson. On a wide screen, Stats with no runs yet opens a report at its title, with no list of reports over it. In dialogue at the narrowest widths, a long word breaks onto the next line instead of pushing the page sideways.', 'live', '["stats","typing-test"]', NULL, NULL, 'release-401', 0, NULL, NULL, '2026-12-10T12:00:00.000Z', '2026-12-10T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-401' AND title = 'Small fixes in Stats and typing');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-10T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-401' AND title = 'Small fixes in Stats and typing' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Your house on the green, full size', 'On the green, your quarters stand on your lot as large as the buildings around them, for the Field quarters, the Treehouse village, the Houseboat, the Mountain cabin, and the Desert outpost, at every step. Your lot grows to fit your house. The thing you set at your Yard stands on your lot, in front of your house. Your lot now lies along the south of the green, beside a lane down its east side. Walk up to it from the lane to hear your house''s name, and press Enter to go in. From dusk, your house''s windows and lamps glow, where it has them, as the green''s lamps do.', 'live', '["profiles"]', NULL, NULL, 'release-408', 0, NULL, NULL, '2026-12-11T12:00:00.000Z', '2026-12-11T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-408' AND title = 'Your house on the green, full size');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-11T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-408' AND title = 'Your house on the green, full size' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Custom in a menu takes your own count', 'Custom in a menu takes your own time or word count, and starts the test.', 'live', '["typing-test"]', NULL, NULL, 'release-409', 0, NULL, NULL, '2026-12-11T12:00:00.000Z', '2026-12-11T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-409' AND title = 'Custom in a menu takes your own count');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-11T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-409' AND title = 'Custom in a menu takes your own count' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Search forgives your typing', 'Search opens faster, most of all on a phone. Search finds a single lesson, drill, or challenge ladder by its name. Type one word and Search shows its entry in the dictionary, with the definition. Search reads a plural as its singular and takes words in any order. "carol christmas" finds *A Christmas Carol*. Search knows other words for the same thing. "font size" finds Text size, and "poems" finds Poetry. When nothing matches, a mistyped word is set right, and a line above the results says what was searched. "setings" finds Settings. In the Library, a word no longer matches in the middle of another word. With your browser set to save data, Search looks inside quotes and other texts only when you choose Search inside the texts.', 'live', '["help","library","lessons"]', NULL, NULL, 'release-410', 0, NULL, NULL, '2026-12-11T12:00:00.000Z', '2026-12-11T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-410' AND title = 'Search forgives your typing');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-11T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-410' AND title = 'Search forgives your typing' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Safe to read through your browser''s translator', 'If your browser translates the site for you, it now leaves the text you type as it is. Before, a translator could change the words on the screen while the test still expected the original letters. Key names such as Tab and Enter, the keyboard under the text, the words in a game, a word list''s words, and people''s codenames stay as they are too.', 'live', '["languages","typing-test"]', NULL, NULL, 'release-411', 0, NULL, NULL, '2026-12-11T12:00:00.000Z', '2026-12-11T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-411' AND title = 'Safe to read through your browser''s translator');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-11T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-411' AND title = 'Safe to read through your browser''s translator' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Pictures in the guide', 'The guide has pictures. Its parts on practice, lessons, games, the library, missions, and GuerillaCoin show the page they describe, in light or dark to match your theme. Where a picture differs by device, choose On a phone or On a computer. Your choice holds as you read on. The part on GuerillaCoin has a chart of what each mission pays, and a flow chart of how a coin is earned and spent. The part on ranks has a chart of the speed each rank begins at. Every chart can also be read as a table, and every flow chart as steps.', 'live', '["help"]', NULL, NULL, 'release-415', 0, NULL, NULL, '2026-12-11T12:00:00.000Z', '2026-12-11T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-415' AND title = 'Pictures in the guide');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-11T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-415' AND title = 'Pictures in the guide' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'A page for each part of the guide', 'Every part of the guide has a page of its own, with an address you can keep or send. Open Topics, at the top of the guide. Guide topics sorts the guide''s pages by subject, and A to Z lists them all by name. A guide page shows where you are, with a way back to its topic and to the guide, and ends with the other pages of its topic. Search finds each page of the guide by its name.', 'live', '["help"]', NULL, NULL, 'release-416', 0, NULL, NULL, '2026-12-11T12:00:00.000Z', '2026-12-11T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-416' AND title = 'A page for each part of the guide');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-11T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-416' AND title = 'A page for each part of the guide' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'The test''s settings sheet fits its rows', 'The test''s settings sheet fits its rows on a phone, and Tape sits with Auto-advance.', 'live', '["typing-test"]', NULL, NULL, 'release-421', 0, NULL, NULL, '2026-12-11T12:00:00.000Z', '2026-12-11T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-421' AND title = 'The test''s settings sheet fits its rows');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-11T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-421' AND title = 'The test''s settings sheet fits its rows' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Quarters that keep up on a wide screen', 'On a wide screen, your quarters open sooner. Moving between the whole house and one room no longer stutters as the picture glides. Your gorilla no longer stops for a moment as it starts to walk, just after the room has opened or turned.', 'live', '["profiles"]', NULL, NULL, 'release-422', 0, NULL, NULL, '2026-12-11T12:00:00.000Z', '2026-12-11T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-422' AND title = 'Quarters that keep up on a wide screen');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-11T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-422' AND title = 'Quarters that keep up on a wide screen' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'problems', 'The next line stays in view', 'On a phone with its keyboard open, the line you are typing and the next line are always in view. When there is no room for the line you just typed as well, that line goes first. The words move up by exactly one line as you reach the next, so no line is cut in half at the top. On a phone, a gap between the stanzas of a poem no longer pushes the next line into the fade at the bottom. With the cursor as tall as the whole line, or with the glow, the cursor is no longer cut off at the top before the first key.', 'live', '["typing-test"]', NULL, NULL, 'release-424', 0, NULL, NULL, '2026-12-11T12:00:00.000Z', '2026-12-11T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-424' AND title = 'The next line stays in view');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-11T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-424' AND title = 'The next line stays in view' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'problems', 'No flash of the light theme', 'Your theme and background picture show from the first moment a page opens, with no flash of the light theme. A picture of your own shows softly from the first moment and sharpens as it loads. A picture from another site still comes a moment later.', 'live', '["look-and-sound"]', NULL, NULL, 'release-426', 0, NULL, NULL, '2026-12-11T12:00:00.000Z', '2026-12-11T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-426' AND title = 'No flash of the light theme');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-11T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-426' AND title = 'No flash of the light theme' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'A switch for motion', 'Settings has a Motion switch, under Accessibility. It starts on. Turn it off and everything changes at once: no fades, no slides, and the pictures that move hold still. A device set to reduce motion already got this. The switch gives the same to everyone, on any device. With motion off, the on-screen keyboard is still as well, and a count shows its final number at once.', 'live', '["accessibility","settings"]', NULL, NULL, 'release-427', 0, NULL, NULL, '2026-12-11T12:00:00.000Z', '2026-12-11T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-427' AND title = 'A switch for motion');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-11T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-427' AND title = 'A switch for motion' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Pages open sooner on a phone', 'Pages you come back to open faster. Your browser now keeps the site''s scripts and styles until they change, where it asked for each of them again after five minutes. Stats, the Pay book, and the Service book show their page sooner on a phone. On a slow connection the site''s letters arrive with the page, so text no longer changes its look a few seconds after you start to read it.', 'live', '["stats","profiles","typing-test"]', NULL, NULL, 'release-428', 0, NULL, NULL, '2026-12-11T12:00:00.000Z', '2026-12-11T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-428' AND title = 'Pages open sooner on a phone');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-11T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-428' AND title = 'Pages open sooner on a phone' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'A coach that reads your stats', 'Coach, in the Learn menu, reads your runs and names what stands out: what mistakes cost you, your weakest keys, a flat stretch. Each finding opens to show the figures behind it. Each finding has one button that starts the practice for it. Until you have 10 runs, Coach says so and tells you how many more it needs. It reads only the stats kept in this browser. After a run, More about this run has a Coaching section when the run has something to show: what mistakes cost you, your most missed key, and one button to practice each. Settings, After a run, can turn it off.', 'live', '["lessons","stats"]', NULL, NULL, 'release-430', 0, NULL, NULL, '2026-12-11T12:00:00.000Z', '2026-12-11T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-430' AND title = 'A coach that reads your stats');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-11T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-430' AND title = 'A coach that reads your stats' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'The Supply Depot sells, and Your cache keeps', 'The Supply Depot shows only what is for sale. A thing you buy leaves the shelf and goes to Your cache. Everything you own is in Your cache, where you wear it, place it, or sell it back. A link to a thing you own opens it there. When you try an item on, your picture still wears what you wear, so you can see the two together.', 'live', '["profiles"]', NULL, NULL, 'release-432', 0, NULL, NULL, '2026-12-12T12:00:00.000Z', '2026-12-12T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-432' AND title = 'The Supply Depot sells, and Your cache keeps');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-12T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-432' AND title = 'The Supply Depot sells, and Your cache keeps' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'A plan for the week', 'On your first visit of the week, Coach makes a plan of up to three steps, sized to how you practice. One button, Start today''s practice, begins the first step you have not done today. Steps tick themselves from your runs. There is nothing to check off, and the plan gives no coins or points. Working on lets you choose what the plan favors: learning the keys, speed, accuracy or steadiness, or leave it to the coach. The next week, Coach says whether last week''s practice moved what it aimed at. When two weeks of the same advice did not, it changes the advice. The Coaching section of a run''s card shows where the run stands in today''s plan. Work on next in Stats now opens Coach. The keys are still shown there, and Practice these keys is still one press away.', 'live', '["lessons","stats"]', NULL, NULL, 'release-437', 0, NULL, NULL, '2026-12-12T12:00:00.000Z', '2026-12-12T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-437' AND title = 'A plan for the week');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-12T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-437' AND title = 'A plan for the week' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Today shows its date, and the day is your own', 'The Today page gives the date under its title, and the picks change at your own midnight, so the picks and On this day are always the same day. The daily text still changes at midnight UTC, and its row says so. The fact''s row shows the fact''s first sentence, and opens the fact ready to type. The whole speech sat under On this day and could be taken for that speech. It sits under the day''s speech now. A typing time such as "9 min" broke across lines beside a long title. It stays on one line.', 'live', '["library"]', NULL, NULL, 'release-438', 0, NULL, NULL, '2026-12-12T12:00:00.000Z', '2026-12-12T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-438' AND title = 'Today shows its date, and the day is your own');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-12T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-438' AND title = 'Today shows its date, and the day is your own' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Your texts, kept more safely', 'When your browser cannot save a change to one of your texts, the page says so and says what to do. A new title, your place, a word test''s setup, Save as lesson and deleting a text are all checked. After you save a text, the page asks your browser to keep your texts when the device runs low on space. Some browsers ask you first. A file too large to hold a text that fits is refused at once, with its size and the limit. It used to be read whole first. A text''s card gives its length in words, where it gave KB. Space left behind by a deleted text is given back.', 'live', '["your-texts"]', NULL, NULL, 'release-439', 0, NULL, NULL, '2026-12-12T12:00:00.000Z', '2026-12-12T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-439' AND title = 'Your texts, kept more safely');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-12T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-439' AND title = 'Your texts, kept more safely' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Export your texts, and bring them back', 'Export, on a text''s card, saves that text as a file: plain text, or Markdown with its chapters as headings. Export all saves every one of your texts in one backup file, each with your place in it. The file is made on your device and goes only where you put it. The box that takes a text reads that backup back whole, in this browser or another. A text already there is left as it is, and nothing is deleted to make room. The profile backup in Settings says that it does not hold your texts, and offers to save them as a second file.', 'live', '["your-texts"]', NULL, NULL, 'release-440', 0, NULL, NULL, '2026-12-12T12:00:00.000Z', '2026-12-12T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-440' AND title = 'Export your texts, and bring them back');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-12T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-440' AND title = 'Export your texts, and bring them back' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Smoother openings, and things that close as they came', 'Menus, search, sheets, and windows open with one gentle motion that settles into place, the same everywhere. What opens now closes with a short fade, where it used to vanish. Search, sheets, windows, and the menus in the header all do. The results card arrives on the same motion, and a toast rises in and fades out. Nothing new moves while you type, and the Motion switch in Settings still turns all of it off.', 'live', '["look-and-sound","accessibility"]', NULL, NULL, 'release-441', 0, NULL, NULL, '2026-12-12T12:00:00.000Z', '2026-12-12T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-441' AND title = 'Smoother openings, and things that close as they came');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-12T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-441' AND title = 'Smoother openings, and things that close as they came' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'A soft change from page to page', 'Going from one page to the next is a soft cross-fade, where the browser can draw one. The header and the bottom bar hold still, and only what differs changes. The fade never makes you wait to type. Press a key as a page arrives and it ends at once. A page turned by a swipe changes without the fade, so the next swipe is taken right away. The Motion switch in Settings turns it off with the rest, and a device set to reduce motion never sees it. A browser that cannot draw it changes pages as before.', 'live', '["look-and-sound","accessibility"]', NULL, NULL, 'release-442', 0, NULL, NULL, '2026-12-12T12:00:00.000Z', '2026-12-12T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-442' AND title = 'A soft change from page to page');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-12T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-442' AND title = 'A soft change from page to page' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Today turns through the kinds of the Library', 'The Today page gives a set of picks for the day, shortest first: something short, a quote, verse, prose, a speech, and the daily text. The kinds change from day to day, so a week brings proverbs, idioms, riddles, tongue twisters, poems, songs, rhymes, stories, myths, fables, and letters. Each pick has its reason in a few words, such as "Given on this day in 1826" or "A poem of 1891". A pick that belongs to the date comes first: a speech given on this day, or a text by an author born or died on it. Today''s quote is one quote, on the Today page and in Practice, and it changes at your own midnight. The picks are counted from one first day, so a date brings a different set each year, and every book can have its day. Each row shows the kind''s icon, and every pick opens ready to type.', 'live', '["library"]', NULL, NULL, 'release-443', 0, NULL, NULL, '2026-12-12T12:00:00.000Z', '2026-12-12T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-443' AND title = 'Today turns through the kinds of the Library');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-12T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-443' AND title = 'Today turns through the kinds of the Library' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Today has a week, a day''s address, and a picture to share', 'Under the day''s picks, a ring for each of the last seven days fills as you type that day''s picks. A ring opens its day. There is no streak, and a day missed costs nothing. Every day has an address of its own, so you can send someone a day''s picks, and a past day can still be typed. Share today makes a picture of the day in your browser: the date, which picks you typed, and your speeds, with a link to that day''s picks. It has no name and none of the words. The results card of the day''s last pick leads to Share today. On a wide screen, the opening lines of the next pick stand beside the list.', 'live', '["library","sharing"]', NULL, NULL, 'release-445', 0, NULL, NULL, '2026-12-12T12:00:00.000Z', '2026-12-12T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-445' AND title = 'Today has a week, a day''s address, and a picture to share');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-12T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-445' AND title = 'Today has a week, a day''s address, and a picture to share' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Your texts opens on your texts', 'Your texts opens on Where you left off: the text you typed last, how far along it is, about how long is left, and one button, Continue, to go on. Each text is one row with its title, its words and chapters, and one fact at the right: the percent typed, New, or a check when all of it is typed. Start over, Choose segment, Rename, Export and the rest are under More. Adding a text has a page of its own, Add a text, opened from Add. Your word lists sit beside your texts, under Word lists. The chapter list reads from the left on a phone, with each chapter''s pages and percent typed beside its title, or under it when they do not fit. Your texts is now at /texts/. The old address still works.', 'live', '["your-texts"]', NULL, NULL, 'release-448', 0, NULL, NULL, '2026-12-12T12:00:00.000Z', '2026-12-12T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-448' AND title = 'Your texts opens on your texts');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-12T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-448' AND title = 'Your texts opens on your texts' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'problems', 'Matching speeds, a steadier keyboard, and Read on time', 'Your best speed in Stats now always matches the speed on that run''s results card. A speed that fell exactly between two hundredths could read one hundredth higher in Stats. Typing with the on-screen keyboard showing no longer stutters on the first space of a run. The keyboard''s bold letters are ready before you start, so the keys stay smooth from the first one. Pressing Read while a library text is still loading on the practice page now opens the reader once the text is ready. Before, that press did nothing.', 'live', '["stats","typing-test","library"]', NULL, NULL, 'release-449', 0, NULL, NULL, '2026-12-12T12:00:00.000Z', '2026-12-12T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-449' AND title = 'Matching speeds, a steadier keyboard, and Read on time');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-12T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-449' AND title = 'Matching speeds, a steadier keyboard, and Read on time' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'GuerillaTown closes', 'GuerillaTown is closed. Its addresses now open the Supply Depot, Your cache, Missions, and your quarters as pages. The links at the foot of Your cache wait for the list of what you own, so they no longer show and then move down.', 'live', '["profiles"]', NULL, NULL, 'release-451', 0, NULL, NULL, '2026-12-12T12:00:00.000Z', '2026-12-12T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-451' AND title = 'GuerillaTown closes');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-12T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-451' AND title = 'GuerillaTown closes' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'A quieter card after a proverb', 'The card after a proverb no longer carries a block of notes about the proverb and its book. The proverbs list still names the book each one comes from.', 'live', '["library"]', NULL, NULL, 'release-455', 0, NULL, NULL, '2026-12-12T12:00:00.000Z', '2026-12-12T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-455' AND title = 'A quieter card after a proverb');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-12T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-455' AND title = 'A quieter card after a proverb' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Quieter cards after riddles and recipes', 'The card after a riddle or a recipe no longer carries a block of notes, as the card after a proverb no longer does. The riddles list still shows each answer when you ask for it, and the recipes list still names each chapter.', 'live', '["library"]', NULL, NULL, 'release-457', 0, NULL, NULL, '2026-12-12T12:00:00.000Z', '2026-12-12T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-457' AND title = 'Quieter cards after riddles and recipes');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-12T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-457' AND title = 'Quieter cards after riddles and recipes' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'A badge for a cleared challenge, and finer lines', 'After a challenge or a drill, the card shows its verdict as a badge, centered: a check in a green circle, "Challenge cleared" in bold, and the challenge''s name under it. A missed challenge shows a red badge with what fell short. The quieter lines on the card are a little finer: your best and your usual speed sit in two soft chips with their figures in bold, the share of a board you beat is in bold beside a rising line, and a ranked run''s place is in bold, in gold when you are first.', 'live', '["typing-test","lessons"]', NULL, NULL, 'release-458', 0, NULL, NULL, '2026-12-12T12:00:00.000Z', '2026-12-12T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-458' AND title = 'A badge for a cleared challenge, and finer lines');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-12T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-458' AND title = 'A badge for a cleared challenge, and finer lines' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'A tidier This month and This year', 'On the challenges page, this month''s goal and each of the year''s goals have a slim bar that fills as you go and turns green once the goal is met. "Met" is a small green badge. The days left in the year sit beside the This year heading, and the text of the year shows your best beside its name once you have typed it. A year''s goal no longer shows a check beside a number still short of its next tier; the check comes once the last tier is reached.', 'live', '["lessons"]', NULL, NULL, 'release-459', 0, NULL, NULL, '2026-12-12T12:00:00.000Z', '2026-12-12T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-459' AND title = 'A tidier This month and This year');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-12T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-459' AND title = 'A tidier This month and This year' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'problems', 'A Shop that does not stall', 'The Shop no longer stalls on a slow phone as it opens. A shelf draws its things when you open it, and the Keyboards and Room parts when you first show them. The list of country flags opens at once and fills as you look, and search still finds every flag.', 'live', '["profiles"]', NULL, NULL, 'release-460', 0, NULL, NULL, '2026-12-12T12:00:00.000Z', '2026-12-12T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-460' AND title = 'A Shop that does not stall');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-12T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-460' AND title = 'A Shop that does not stall' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'A fuller head on a text''s details', 'In the details of a book, a story or a play, the share you have typed and the count of words or chapters sit beside the cover, where there was an empty space. The picture''s credit is one line under the cover and the facts, where it ran down a narrow column. On a wide screen the cover in the details is larger, and the Read and Type times sit beside it.', 'live', '["library"]', NULL, NULL, 'release-464', 0, NULL, NULL, '2026-12-12T12:00:00.000Z', '2026-12-12T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-464' AND title = 'A fuller head on a text''s details');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-12T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-464' AND title = 'A fuller head on a text''s details' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Finer lines on the results card', 'When you set a new personal best, the gain over your old best is in bold beside a small rising line. After a lesson, "Lesson passed." is a badge with a green check, as a cleared challenge is. A run short of the lesson''s rule shows a target beside what to aim for. A line that names a best, such as a quote''s best or your first best in mental math, is a soft chip with the figure in bold, on gold when the best is new. After numbers and dates, each figure and its words sit in two columns. After mental math, the figures in each line are in bold. Under Keys, the run''s average key time is in bold. After fill in the blank, the missing word is in bold.', 'live', '["typing-test","lessons"]', NULL, NULL, 'release-465', 0, NULL, NULL, '2026-12-12T12:00:00.000Z', '2026-12-12T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-465' AND title = 'Finer lines on the results card');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-12T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-465' AND title = 'Finer lines on the results card' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Progress you can see at a glance', 'On Missions, a mission under way has a slim bar along the foot of its row that shows how far along it is. On Today, a slim bar under the date fills as you type the day''s picks, and turns green when all of them are typed. On Stats, the figure in each report''s one-line summary is in bold, and a gain in speed is green. On Ranks, the speed each rank starts from is in bold. On the Coach page, the week''s sittings have a slim bar that turns green when the week is done. On Lessons, the Drills link has an arrow after it, so it reads as a link and not as a heading with nothing under it.', 'live', '["profiles","stats","library","lessons"]', NULL, NULL, 'release-466', 0, NULL, NULL, '2026-12-12T12:00:00.000Z', '2026-12-12T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-466' AND title = 'Progress you can see at a glance');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-12T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-466' AND title = 'Progress you can see at a glance' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Clearer lines on Training and the Coach page', 'On Training, the count of letters unlocked is in bold over a slim bar, and the focus letter is drawn as its key. On the Coach page, the figures in what your stats say are in bold.', 'live', '["lessons","stats"]', NULL, NULL, 'release-467', 0, NULL, NULL, '2026-12-12T12:00:00.000Z', '2026-12-12T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-467' AND title = 'Clearer lines on Training and the Coach page');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-12T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-467' AND title = 'Clearer lines on Training and the Coach page' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'problems', 'One tooltip at a time', 'Moving from the chart to the words below it with the keyboard no longer leaves the chart''s tooltip open over the word''s. A tooltip opened by the keyboard shows only while its place still has the focus.', 'live', '["typing-test","accessibility"]', NULL, NULL, 'release-468', 0, NULL, NULL, '2026-12-12T12:00:00.000Z', '2026-12-12T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-468' AND title = 'One tooltip at a time');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-12T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-468' AND title = 'One tooltip at a time' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Flags, bandanas, frames, and looks shown as things', 'Every flag is drawn large on one pole, the country flags included, so the cloth is what you see. A bandana is shown folded, with its pattern large enough to read: paisley, key caps, the star field, and the rest. A frame is shown as its ring alone, with nobody in it. A tattoo is shown on a card, as a tattoo shop shows its designs. A beard, a mustache, or a scar is drawn large on a card too, with a small close view of the face beside it. Choosing a card still shows the thing on your picture, beside the shelves.', 'live', '["profiles","look-and-sound"]', NULL, NULL, 'release-472', 0, NULL, NULL, '2026-12-12T12:00:00.000Z', '2026-12-12T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-472' AND title = 'Flags, bandanas, frames, and looks shown as things');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-12T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-472' AND title = 'Flags, bandanas, frames, and looks shown as things' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Nameplates, cursors, effects, and backgrounds fill their cards', 'A nameplate''s card shows the plate large, where it was a thin strip in an empty card. A cursor''s card shows the cursor itself, large. The two letters that stood beside it, and were the biggest thing on the card, are gone. A personal best effect is drawn to fill its card, with an outline, so flares and fireworks no longer fade on a light page. A background is shown in a small frame, in its own full colors in both themes.', 'live', '["profiles","look-and-sound","typing-test"]', NULL, NULL, 'release-473', 0, NULL, NULL, '2026-12-12T12:00:00.000Z', '2026-12-12T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-473' AND title = 'Nameplates, cursors, effects, and backgrounds fill their cards');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-12T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-473' AND title = 'Nameplates, cursors, effects, and backgrounds fill their cards' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Room things in one line, with no white edge', 'Furniture and the other things for your room keep their own colors and a dark outline in both themes. In the dark theme they no longer wear a white edge. A rug is shown whole, from above, where its card showed a sliver. A wall or a floor is shown as a sample, with every pattern at the same scale. A kind or a style of house shows the house itself, large, with no landscape around it. A thing for the roof or the yard is shown alone, with no piece of roof or ground under it. Pets keep their lines on a card, so the gecko, the fish, and the fruit bat are easier to make out.', 'live', '["profiles","look-and-sound"]', NULL, NULL, 'release-474', 0, NULL, NULL, '2026-12-12T12:00:00.000Z', '2026-12-12T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-474' AND title = 'Room things in one line, with no white edge');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-12T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-474' AND title = 'Room things in one line, with no white edge' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Small pictures in the Pay book, and worn gear in the same line', 'In the Pay book, a purchase, a sale back, and a trade each show a small picture of the thing itself, where every row had the same mark. Hats, glasses, and the other gear on a picture are outlined in the same dark line as their cards in the Shop. Seventeen thin things for your room, such as the string of pennants, the signpost, and the weather vane, have a small drawing of their own, so each can be told at a glance in a list.', 'live', '["profiles","look-and-sound"]', NULL, NULL, 'release-475', 0, NULL, NULL, '2026-12-12T12:00:00.000Z', '2026-12-12T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-475' AND title = 'Small pictures in the Pay book, and worn gear in the same line');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-12T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-475' AND title = 'Small pictures in the Pay book, and worn gear in the same line' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'A clearer end to a game''s round', 'When a game''s round ends, your personal best and your service points are two soft chips with their figures in bold. The best is on gold when the round set it. A round you won shows Won in green. On Training, on a wide screen, the bar under the count of letters is the width of the keyboard below it, where it ran across the page.', 'live', '["games","lessons"]', NULL, NULL, 'release-485', 0, NULL, NULL, '2026-12-12T12:00:00.000Z', '2026-12-12T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-485' AND title = 'A clearer end to a game''s round');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-12T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-485' AND title = 'A clearer end to a game''s round' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'One place in each of your texts', 'Each of your texts has one place, where you stopped, and Continue always opens it. Start over, in More, clears it after it asks. A part is one paragraph, and Choose part lists them all with a check on the ones you have typed. Headings and titles are shown, and never typed. One header for every text of yours on the practice page: its title takes you back, Chapter 4/15 opens the list of chapters, and a thin bar shows how much of the whole text you have typed. Under the text, the page says Page 2/5, or Part 12/481 when you type by part. Part is the word everywhere, in place of segment.', 'live', '["your-texts"]', NULL, NULL, 'release-486', 0, NULL, NULL, '2026-12-12T12:00:00.000Z', '2026-12-12T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-486' AND title = 'One place in each of your texts');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-12T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-486' AND title = 'One place in each of your texts' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Find and file your texts', 'Search, on Your texts, looks in titles first and then inside your texts. A text that holds your words says where, with the chapter or the page and the whole sentence. Capitals and accents do not matter, and what you type is kept nowhere. The order of your list is a pop-up: Recent, Title, Added, Progress or Length. Your choice is kept in this browser. Search and the order appear once you have four texts. Folders. Move to folder, in More on a text''s page, files a text in one folder. Your list has a folder pop-up with counts, and Rename folder and Delete folder. Deleting a folder keeps its texts. Export all carries each text''s folder and your list of folders, and adding that file makes them again. On a phone the line above your list stays Search, the order and Add, and the folder moves into the order''s pop-up. A removed text keeps its folder, and Put back returns it there.', 'live', '["your-texts"]', NULL, NULL, 'release-489', 0, NULL, NULL, '2026-12-12T12:00:00.000Z', '2026-12-12T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-489' AND title = 'Find and file your texts');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-12T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-489' AND title = 'Find and file your texts' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Ways to type', 'A text''s page has Ways to type, under its contents. A passage is a minute of the text, starting at the first paragraph you have not typed. It never moves your place, and it counts toward the text''s speed, accuracy, and time. Hard words lists the words you missed most in a text, with their count, and types them as a short drill, most missed first. A word you type cleanly three times leaves the list. It shows up once you have five. How much at a time is a setting for each text: a page, a chapter, or a part. It changes what one run is and where Continue, the contents, and Next go on to. Your place and your typed marks stay exactly where they were. The word test is a row under Ways to type, and its filter is Only words that match, with an example, in place of a regular expression. Where you left off said "Part 12/30" for a text of one chapter while the text''s page said "Page 2/5". Both now say it in the way you type the text, and so does the page under the text.', 'live', '["your-texts"]', NULL, NULL, 'release-491', 0, NULL, NULL, '2026-12-12T12:00:00.000Z', '2026-12-12T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-491' AND title = 'Ways to type');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-12T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-491' AND title = 'Ways to type' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Hard texts read true', 'A page you type in two visits now counts as typed. Stop part way, come back, finish it, and its paragraphs are all marked, the same as typing it straight through. Library books do the same. Code, and anything else you paste or add as a plain-text file, is kept as you wrote it. Words in angle brackets such as `<aside>`, and codes such as `&amp;`, are no longer taken out. A web page, EPUB, Word, or OpenDocument file still has its markup removed. Editing a text no longer moves your place by a character or two. A change before your place moves it by exactly the change in length, a change after it leaves it alone, and a place in code or verse stays put. Ligatures such as ﬁ and ﬂ are spelled as their letters, so every key you have can type them. The preview counts them. Text pasted from a scan, or added as a plain-text file, loses its running heads, its page numbers on lines of their own, and a contents list set with dotted lines. The preview counts each, and the cleanup switch turns it off. The list of changes names every mark the scan cleanup removes, footnote marks and daggers included. A single text you export as plain text or Markdown comes back as it was: the same title, chapters and words, with no title typed twice and no extra chapter. Verse and code come back as verse and code. A poem whose lines start in lower case is now guessed as verse, with its stanzas and indentation kept. Text wrapped at one width stays prose. A PDF whose own title is a web address, such as about:blank, is named for its file instead.', 'live', '["your-texts"]', NULL, NULL, 'release-494', 0, NULL, NULL, '2026-12-12T12:00:00.000Z', '2026-12-12T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-494' AND title = 'Hard texts read true');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-12T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-494' AND title = 'Hard texts read true' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Edit a chapter at a time', 'A long text of two or more chapters has a choice above the box when you edit it. Pick the whole text, or one chapter by its number and title, and the box holds that chapter alone. A chapter''s box starts with its title on a line that starts with ##. A second ## line splits the chapter in two. Empty the box and the page asks whether to delete the chapter. A long book can be edited. A text too long for the box whole opens at the chapter you are in, and you edit it one chapter at a time. Saving a chapter leaves the other chapters as they were, with your place and your marks in them. The plain o types ø, and a capital O types Ø, wherever a plain letter already types its accented form: in books, quotes and lessons, and in your own texts. A passage and Hard words from a text of your own take the plain letter for an accented one, as reading the text by chapter does. Type e for é, n for ñ, u for ü, c for ç, and o for ø. The exact letter works too.', 'live', '["your-texts"]', NULL, NULL, 'release-495', 0, NULL, NULL, '2026-12-13T12:00:00.000Z', '2026-12-13T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-495' AND title = 'Edit a chapter at a time');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-13T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-495' AND title = 'Edit a chapter at a time' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'problems', 'A plan step counts only its own practice', 'A step of the Coach''s plan now ticks only for its own practice. Before, slow words, mix-ups, a lesson review and Practice my mistakes could each tick a step that asked for another.', 'live', '["lessons"]', NULL, NULL, 'release-497', 0, NULL, NULL, '2026-12-13T12:00:00.000Z', '2026-12-13T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-497' AND title = 'A plan step counts only its own practice');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-13T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-497' AND title = 'A plan step counts only its own practice' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'The guide''s pages on practice, lessons, and games', 'More ways to practice, Lessons, drills, and challenges, and Games are each written as short pages, one subject to a page, with pictures of the real site, charts, and flow charts. Every kind of practice has a page of its own, from dictation and the 911 dispatcher to Morse code, word ladders, and the endless runs, and one page lists them all. Lessons has pages for the course''s stages, passing a lesson, training, the hand guide, and lessons of your own. Drills and challenges have pages for each kind and for the ladders. Each game has a page that tells how a round starts and ends, how it is scored, its modes, and what it counts toward. In the guide''s tables, a name that leads to its page or setting is a full-size target to press.', 'live', '["help"]', NULL, NULL, 'release-499', 0, NULL, NULL, '2026-12-13T12:00:00.000Z', '2026-12-13T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-499' AND title = 'The guide''s pages on practice, lessons, and games');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-13T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-499' AND title = 'The guide''s pages on practice, lessons, and games' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Send a text as a file', 'A text''s page has Send as a file in More. It saves a file you pass on yourself, with the title, the words and the chapters, and not your place, your numbers, your notes or your folder. Add a text opens a file someone sent and saves nothing until you choose. Save to your texts keeps it as a new text. Type once types it without saving it. A text sent as a file never goes through this site, which keeps no copy for anyone else and has no link to a text.', 'live', '["your-texts"]', NULL, NULL, 'release-500', 0, NULL, NULL, '2026-12-13T12:00:00.000Z', '2026-12-13T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-500' AND title = 'Send a text as a file');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-13T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-500' AND title = 'Send a text as a file' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Right-to-left texts', 'A text of your own in Arabic, Hebrew, Persian or Urdu is typed right to left on the practice page. The words start at the right, the cursor moves left, and a line that wraps starts at the right again. Each paragraph goes the way its own letters do, so an English text with one Arabic paragraph draws each the right way. Code always runs left to right. The title of such a text, its chapters, its row in Your texts, a search result and the Edit box read right to left too. A Latin word or a number inside a right-to-left line keeps its own order.', 'live', '["your-texts"]', NULL, NULL, 'release-501', 0, NULL, NULL, '2026-12-13T12:00:00.000Z', '2026-12-13T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-501' AND title = 'Right-to-left texts');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-13T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-501' AND title = 'Right-to-left texts' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'The guide''s pages on the library and reading', 'Library and reading is written as short pages, one subject to a page, with pictures of the real site, charts, and flow charts. Books, plays, short stories, speeches, and the two encyclopedias each have a page, and so do quotes, idioms, parables, poems, songs, rhymes, self-talk, facts, and first and last lines. Pages on finding a text tell how today''s picks, shelves, authors and sources, similar books, and reading times work. Pages on reading cover the reader, Zen reading, highlights and notes, reading on the practice page, and restart and skip in a long text. Your texts, the files you can bring in, your word lists, collections, and completion and reset each have a page of their own.', 'live', '["help"]', NULL, NULL, 'release-502', 0, NULL, NULL, '2026-12-13T12:00:00.000Z', '2026-12-13T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-502' AND title = 'The guide''s pages on the library and reading');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-13T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-502' AND title = 'The guide''s pages on the library and reading' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'The Library''s lists open faster', 'Books, stories, songs, recipes, and the Library''s other long lists open faster, above all on a phone, and answer sooner while they load.', 'live', '["library"]', NULL, NULL, 'release-504', 0, NULL, NULL, '2026-12-13T12:00:00.000Z', '2026-12-13T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-504' AND title = 'The Library''s lists open faster');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-13T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-504' AND title = 'The Library''s lists open faster' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Dictation for your texts', 'A text''s page has a Dictation row under Ways to type. Your device reads a few sentences of the text aloud, and you type what you hear. Verse and lists are read a line at a time, and the line break is neither said nor typed. Code has no Dictation row, since a voice cannot say code. A dictation starts at the first paragraph you have not typed, and leaves your place and your typed marks as they were. It counts toward none of the text''s speed, accuracy or time. The words are said by a voice on your device and go nowhere. The voice follows the text''s alphabet, and the page says when your browser has none for it.', 'live', '["your-texts","accessibility"]', NULL, NULL, 'release-505', 0, NULL, NULL, '2026-12-13T12:00:00.000Z', '2026-12-13T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-505' AND title = 'Dictation for your texts');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-13T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-505' AND title = 'Dictation for your texts' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Some days on Today are an author''s day', 'Some days on the Today page are an author''s day. When the date brings a speech an author gave, or a text by an author born or died on it, the quote, the verse, the prose, or the speech are theirs too, wherever the Library has one. On such a day a line under the date says whose day it is, and its tooltip names the picks. Today''s quote in Practice is the same quote on an author''s day. The week''s rings sit under the date, above the day''s picks.', 'live', '["library"]', NULL, NULL, 'release-509', 0, NULL, NULL, '2026-12-13T12:00:00.000Z', '2026-12-13T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-509' AND title = 'Some days on Today are an author''s day');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-13T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-509' AND title = 'Some days on Today are an author''s day' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Weak keys for the keyboard in front of you', 'Coach now names the weak keys and slow pairs of the layout and the kind of keyboard you are typing on. A key that is weak only on your phone is no longer named at your desk, and a layout you are learning no longer colors the one you know. The drills on your weakest keys and your weakest pairs follow the same rule, so a drill types the keys Coach named. Until a layout or a device has 800 presses, Coach reads all your typing, as before.', 'live', '["lessons","stats"]', NULL, NULL, 'release-510', 0, NULL, NULL, '2026-12-13T12:00:00.000Z', '2026-12-13T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-510' AND title = 'Weak keys for the keyboard in front of you');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-13T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-510' AND title = 'Weak keys for the keyboard in front of you' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'The coach''s first line, in plain words', 'Before you have enough runs, Coach now says "The coach needs 10 runs before it can tell you what to practice." and, once you have some, how many you have so far.', 'live', '["stats","lessons"]', NULL, NULL, 'release-511', 0, NULL, NULL, '2026-12-13T12:00:00.000Z', '2026-12-13T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-511' AND title = 'The coach''s first line, in plain words');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-13T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-511' AND title = 'The coach''s first line, in plain words' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Add a text from the share menu', 'Where your browser and device allow it, the installed app now shows in another app''s Share menu. Share some words or a file, and Add a text opens with them in the box and the preview drawn. Nothing is saved until you press Save text, and the app takes what you share on your device. A share is kept for five minutes and taken once. A page''s address cannot be added. If that is all you share, Add a text says so and asks you to paste the words from the page.', 'live', '["your-texts","sharing"]', NULL, NULL, 'release-512', 0, NULL, NULL, '2026-12-13T12:00:00.000Z', '2026-12-13T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-512' AND title = 'Add a text from the share menu');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-13T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-512' AND title = 'Add a text from the share menu' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Read a scanned PDF', 'A PDF that holds only pictures of pages can now be added. Add a text asks first, says how big the text reader is, and fetches it only when you press Read the pages. It reads English, on your device, one page at a time, and shows the page it is on. Stop keeps the pages read so far and goes on to the preview with them. The reader is kept in this browser, so the next scan fetches nothing and works with no connection. A page that cannot be read is left out, and Add a text says how many. The preview says once that the words were read from pictures and may hold mistakes, and Edit can fix them.', 'live', '["your-texts"]', NULL, NULL, 'release-513', 0, NULL, NULL, '2026-12-13T12:00:00.000Z', '2026-12-13T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-513' AND title = 'Read a scanned PDF');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-13T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-513' AND title = 'Read a scanned PDF' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Your rank marks your XP, and a smoother cursor', 'On the results card, XP carries your rank''s insignia, beside the coin, the service book and the medal, and the mark changes as your rank rises. Smooth cursor motion glides longer and more softly, and Smooth line scrolling slides more gently, so each is easy to see when it is on.', 'live', '["typing-test","stats"]', NULL, NULL, 'release-514', 0, NULL, NULL, '2026-12-13T12:00:00.000Z', '2026-12-13T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-514' AND title = 'Your rank marks your XP, and a smoother cursor');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-13T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-514' AND title = 'Your rank marks your XP, and a smoother cursor' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'problems', 'A cursor that glides without a hitch', 'Smooth cursor motion glides evenly from letter to letter, with no burst and no stop at each letter, and keeps gliding while the page handles your keys.', 'live', '["typing-test","look-and-sound"]', NULL, NULL, 'release-515', 0, NULL, NULL, '2026-12-14T12:00:00.000Z', '2026-12-14T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-515' AND title = 'A cursor that glides without a hitch');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-14T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-515' AND title = 'A cursor that glides without a hitch' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Custom lengths in hours and minutes, and 0 for zen', 'The custom time field takes hours and minutes as well as seconds: 1h30m, 90m, 45s and 2h all work, and a plain number is still seconds. A time test no longer stops at an hour; it can be as long as you like. Enter 0 in the custom time or word field to start zen, which runs with no end until you end it. Zen sets no personal best. A line under each custom field says what it takes, and a value that can''t be read says so there, with what to type instead.', 'live', '["typing-test"]', NULL, NULL, 'release-516', 0, NULL, NULL, '2026-12-14T12:00:00.000Z', '2026-12-14T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-516' AND title = 'Custom lengths in hours and minutes, and 0 for zen');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-14T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-516' AND title = 'Custom lengths in hours and minutes, and 0 for zen' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Presets of all your settings', 'Presets. In Settings, Profile and data, save all your settings under a name, how the site looks and sounds and how a test goes, and put them back with one press. A preset is a copy of your settings as they were when you saved it. It does not change when your settings change later. Reset settings keeps your presets, as it keeps your saved themes.', 'live', '["settings","look-and-sound","typing-test"]', NULL, NULL, 'release-518', 0, NULL, NULL, '2026-12-14T12:00:00.000Z', '2026-12-14T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-518' AND title = 'Presets of all your settings');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-14T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-518' AND title = 'Presets of all your settings' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'A slower cursor glide, and your rank beside XP', 'The cursor now glides at the slow speed unless you choose another. Cursor glide speed, in Settings, still offers Medium and Fast. When a run lowers your XP or leaves it the same, the results card now shows it as it shows a gain, with your rank''s insignia, the total, and the change beside it.', 'live', '["typing-test","look-and-sound","stats"]', NULL, NULL, 'release-519', 0, NULL, NULL, '2026-12-14T12:00:00.000Z', '2026-12-14T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-519' AND title = 'A slower cursor glide, and your rank beside XP');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-14T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-519' AND title = 'A slower cursor glide, and your rank beside XP' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Zen bests', 'Zen keeps bests of its own: your longest zen run, the most words in one, your fastest run of 5, 15 and 30 minutes or more and of an hour or more, and your best accuracy and steadiest run of 5 minutes or more. When a zen run sets one, the results card says so, such as "Longest zen run: 42 minutes". Stats lists them under Personal bests as Your zen bests, each with a link to the run that set it. The zen runs you typed before count toward them. Only time spent typing counts toward a zen run''s length, so a run left open adds nothing while you are away. Zen still sets no personal best and never goes on a leaderboard.', 'live', '["typing-test","stats"]', NULL, NULL, 'release-520', 0, NULL, NULL, '2026-12-14T12:00:00.000Z', '2026-12-14T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-520' AND title = 'Zen bests');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-14T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-520' AND title = 'Zen bests' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'What is GuerillaType?', 'The home page has one quiet link under the test, What is GuerillaType? It opens a page that says what the site is, shows each main place with a picture and a link, says who it is for, and says what I promise. About is in the footer, and search finds it. On Stats, in a window between 900 and 1,200 px wide, the choice of days covered the page''s title. It now stands under the title, and a report''s name no longer breaks in the middle of a word.', 'live', '["help","stats"]', NULL, NULL, 'release-521', 0, NULL, NULL, '2026-12-14T12:00:00.000Z', '2026-12-14T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-521' AND title = 'What is GuerillaType?');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-14T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-521' AND title = 'What is GuerillaType?' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'How GuerillaType compares', 'A page, How GuerillaType compares, sets out the comparison row by row, and each site in it has a page of its own. Every fact was checked on the site itself, and a cell that could not be checked says so. The About page shows a short version, and each site in it links to that site''s page.', 'live', '["help"]', NULL, NULL, 'release-522', 0, NULL, NULL, '2026-12-14T12:00:00.000Z', '2026-12-14T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-522' AND title = 'How GuerillaType compares');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-14T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-522' AND title = 'How GuerillaType compares' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'The guide''s pages on Stats', 'Stats is written as short pages, one subject to a page, with pictures of the real site, charts, and flow charts. Time ranges, printing your stats, and Share my progress each have a page. Pages on speed and accuracy cover the speed trend, progress over time, accuracy, and errors. Pages on keys cover the keys you mix up, the keyboard heatmap, your slowest keys, fingers, your slowest letter pairs, and missed words. Personal bests in Stats, run detail, history, totals, daily activity, and habits each have a page. Each report has a page: by kind of typing, by work, the library, lesson trends, training, endurance, games, and people like you.', 'live', '["help","stats"]', NULL, NULL, 'release-523', 0, NULL, NULL, '2026-12-14T12:00:00.000Z', '2026-12-14T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-523' AND title = 'The guide''s pages on Stats');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-14T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-523' AND title = 'The guide''s pages on Stats' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'problems', 'Missions hold still as they load', 'On Missions, the line that names the week''s operation no longer grows by a pixel and then shrinks as the page loads, so nothing under it moves.', 'live', '["profiles"]', NULL, NULL, 'release-524', 0, NULL, NULL, '2026-12-14T12:00:00.000Z', '2026-12-14T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-524' AND title = 'Missions hold still as they load');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-14T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-524' AND title = 'Missions hold still as they load' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'problems', 'A smoother cursor glide', 'With Smooth cursor motion on, the cursor no longer jerks or shows a second copy of itself when you type fast. It now keeps its speed from one letter to the next.', 'live', '["typing-test"]', NULL, NULL, 'release-526', 0, NULL, NULL, '2026-12-14T12:00:00.000Z', '2026-12-14T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-526' AND title = 'A smoother cursor glide');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-14T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-526' AND title = 'A smoother cursor glide' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'problems', 'Presets open where they should', 'Settings, opened over the guide, now goes to its own Presets, not to the guide''s section of the same name.', 'live', '["settings","help"]', NULL, NULL, 'release-527', 0, NULL, NULL, '2026-12-14T12:00:00.000Z', '2026-12-14T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-527' AND title = 'Presets open where they should');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-14T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-527' AND title = 'Presets open where they should' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Put away the About link', 'The "What is GuerillaType?" link under the typing test has an x that puts it away for good on this device, as Take the tour''s does.', 'live', '["typing-test"]', NULL, NULL, 'release-529', 0, NULL, NULL, '2026-12-15T12:00:00.000Z', '2026-12-15T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-529' AND title = 'Put away the About link');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-15T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-529' AND title = 'Put away the About link' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'New here? in one button', 'Take the tour and What is GuerillaType? are one button on the home page, New here?, which opens a short menu of the two. Its x puts it away for good.', 'live', '["help"]', NULL, NULL, 'release-533', 0, NULL, NULL, '2026-12-15T12:00:00.000Z', '2026-12-15T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-533' AND title = 'New here? in one button');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-15T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-533' AND title = 'New here? in one button' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Why I made it', 'The About page says why I made GuerillaType, how I built it, and that I have no plans to charge for any of it.', 'live', '["help"]', NULL, NULL, 'release-534', 0, NULL, NULL, '2026-12-15T12:00:00.000Z', '2026-12-15T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-534' AND title = 'Why I made it');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-15T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-534' AND title = 'Why I made it' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'A site to learn, compete, play, and enjoy', 'The About page and the guide describe GuerillaType as what it is: an all-in-one typing site for anyone who wants to learn, compete, play, or simply enjoy typing. Why I made it now comes first on the About page.', 'live', '["help"]', NULL, NULL, 'release-535', 0, NULL, NULL, '2026-12-15T12:00:00.000Z', '2026-12-15T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-535' AND title = 'A site to learn, compete, play, and enjoy');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-15T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-535' AND title = 'A site to learn, compete, play, and enjoy' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'problems', 'Menu links that always open', 'A link in a small menu, such as What is GuerillaType? under New here?, sometimes did nothing on a phone. The menu no longer closes before the press reaches the link.', 'live', '["help"]', NULL, NULL, 'release-536', 0, NULL, NULL, '2026-12-15T12:00:00.000Z', '2026-12-15T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-536' AND title = 'Menu links that always open');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-15T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-536' AND title = 'Menu links that always open' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'problems', 'Service board on a phone', 'On a phone, the Service board fits the screen. The time typed sits under each codename, and a codename no longer breaks in the middle.', 'live', '["compete"]', NULL, NULL, 'release-553', 0, NULL, NULL, '2026-12-16T12:00:00.000Z', '2026-12-16T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-553' AND title = 'Service board on a phone');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-16T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-553' AND title = 'Service board on a phone' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'problems', 'The cursor stays under the letter', 'With the underline, dot or wedge cursor and smooth motion on, the cursor no longer jumps to the top of the letter while it glides.', 'live', '["typing-test"]', NULL, NULL, 'release-560', 0, NULL, NULL, '2026-12-17T12:00:00.000Z', '2026-12-17T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-560' AND title = 'The cursor stays under the letter');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-17T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-560' AND title = 'The cursor stays under the letter' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Speed counts whole words', 'Speed now counts whole words typed right, with the space after each. A word with a mistake left in, or one the time cut off, counts for nothing. Fix a mistake before the end and the word counts again. The leaderboards count the same way. Your earlier personal bests and entries keep the speeds they had.', 'live', '["typing-test","compete"]', NULL, NULL, 'release-561', 0, NULL, NULL, '2026-12-17T12:00:00.000Z', '2026-12-17T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-561' AND title = 'Speed counts whole words');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-17T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-561' AND title = 'Speed counts whole words' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Plainer information sheets', 'The i sheets now explain each page in fewer, plainer words.', 'live', '["help"]', NULL, NULL, 'release-567', 0, NULL, NULL, '2026-12-19T12:00:00.000Z', '2026-12-19T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-567' AND title = 'Plainer information sheets');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-19T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-567' AND title = 'Plainer information sheets' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Space in Number pad, and timed races that end', 'In Number pad, Space moves to the next figure as Enter does. It was a wrong key there. Number pad''s columns sit closer, each as wide as the longest figure in the run. A race against someone''s timed test now ends when you finish its text, rather than running on to the clock.', 'live', '["typing-test"]', NULL, NULL, 'release-569', 0, NULL, NULL, '2026-12-19T12:00:00.000Z', '2026-12-19T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-569' AND title = 'Space in Number pad, and timed races that end');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-19T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-569' AND title = 'Space in Number pad, and timed races that end' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Each word list says what it holds', 'Each word list''s own i now says what that list holds, and the i on Word lists explains in a few sentences how to choose one.', 'live', '["library"]', NULL, NULL, 'release-571', 0, NULL, NULL, '2026-12-19T12:00:00.000Z', '2026-12-19T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-571' AND title = 'Each word list says what it holds');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-19T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-571' AND title = 'Each word list says what it holds' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'problems', 'The right year on the contact form', 'When you suggest a text through the contact form, the public domain box now names the same year as the rest of the site: published before 1931.', 'live', '["help"]', NULL, NULL, 'release-572', 0, NULL, NULL, '2026-12-20T12:00:00.000Z', '2026-12-20T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-572' AND title = 'The right year on the contact form');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-20T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-572' AND title = 'The right year on the contact form' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'problems', 'A day''s runs, easy to read', 'When you open a day on the Activity calendar in Stats, each run reads on two lines: its name, such as "Time · 15s", across the first, and its time, speed and accuracy on the second. Names no longer break after a few letters.', 'live', '["stats"]', NULL, NULL, 'release-576', 0, NULL, NULL, '2026-12-20T12:00:00.000Z', '2026-12-20T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-576' AND title = 'A day''s runs, easy to read');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-20T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-576' AND title = 'A day''s runs, easy to read' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'GuerillaType belongs to everyone', 'Everything GuerillaType made is in the public domain: its code, its words, its name, the gorilla, and every picture drawn for it. You may copy, change, and use any of it, without asking. Anyone may help build the site: report a bug, suggest an idea, or send a change. The [license page](/license/) says where.', 'live', '["help"]', NULL, NULL, 'release-581', 0, NULL, NULL, '2026-12-20T12:00:00.000Z', '2026-12-20T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-581' AND title = 'GuerillaType belongs to everyone');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-20T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-581' AND title = 'GuerillaType belongs to everyone' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'The You page, plainer', 'The You page lists its links plainly, each with its icon and its name, and no counts or lines beside them.', 'live', '["profiles"]', NULL, NULL, 'release-584', 0, NULL, NULL, '2026-12-21T12:00:00.000Z', '2026-12-21T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-584' AND title = 'The You page, plainer');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-21T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-584' AND title = 'The You page, plainer' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'problems', 'Your picture keeps your latest choice', 'When you change what your picture wears and then change it again quickly, it now always shows the last thing you chose. On a phone, the typing page no longer scrolls up and down for a moment while it loads.', 'live', '["profiles","typing-test"]', NULL, NULL, 'release-586', 0, NULL, NULL, '2026-12-21T12:00:00.000Z', '2026-12-21T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-586' AND title = 'Your picture keeps your latest choice');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-21T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-586' AND title = 'Your picture keeps your latest choice' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'problems', 'Every line of a game is read aloud', 'In the games, a screen reader now gets every line, even when two come at once. In Ciphers, the letter that finished a dispatch was never read, and a fast key could silence the dispatch itself. In Removed texts, closing the delete question no longer moves your place back to Delete after you have moved on by keyboard.', 'live', '["games","accessibility"]', NULL, NULL, 'release-587a', 0, NULL, NULL, '2026-12-22T12:00:00.000Z', '2026-12-22T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-587a' AND title = 'Every line of a game is read aloud');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-22T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-587a' AND title = 'Every line of a game is read aloud' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'The replay shows what your mistakes cost', 'Under a replay, a list of your mistakes says how long each took to notice and to fix, and the speed it cost you. Press one to jump the replay to it. The replay colors each letter by how fast you typed it. Replay speed colors, in Settings under After a run, switches it to whole words. A keyboard under the replay warms as each key is pressed, and cools again as you scrub back. The Coach tells you when you are slow to notice your mistakes, and what that costs you a run.', 'live', '["typing-test","stats","sharing","settings"]', NULL, NULL, 'release-597', 0, NULL, NULL, '2026-12-22T12:00:00.000Z', '2026-12-22T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-597' AND title = 'The replay shows what your mistakes cost');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-22T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-597' AND title = 'The replay shows what your mistakes cost' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Read ahead, and go back to a text', 'Before your first key, a long text scrolls with the wheel, a swipe, or the arrow keys, so you can read ahead. Your first key brings it back to the start. Previous text on the results card, or Shift + Enter, goes back to the text you had before. Next then returns the same texts in order before drawing a new one. It works for words, quotes, facts, songs, and the other kinds that draw a text, in this tab.', 'live', '["typing-test"]', NULL, NULL, 'release-599', 0, NULL, NULL, '2026-12-22T12:00:00.000Z', '2026-12-22T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-599' AND title = 'Read ahead, and go back to a text');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-22T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-599' AND title = 'Read ahead, and go back to a text' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Themed word lists', 'Themed word lists, each the names of one theme: the elements, the constellations, the planets and their moons, dog and cat breeds, birds of prey, instruments, programming languages, the Greek and Roman gods, the world''s languages, and sports. Each theme comes in English, and all but cat breeds come in Spanish and German too, such as Constellations in German, from Orion to Großer Bär, or Birds of prey in Spanish, from Águila real to cóndor californiano and beyond. Element symbols, all 118 from H to Og, for the shift key. In every themed list the best known names come first, and a whole set, such as the 118 elements or the 88 constellations, is there in full, in every language it comes in. Choose Themes under Kind on the word lists page to see them all, or open English and Other languages. A themed list''s page has Report a word, in its i, for a name that is wrong, missing or misspelled, and says where its names come from.', 'live', '["typing-test","library"]', NULL, NULL, 'release-602', 0, NULL, NULL, '2026-12-22T12:00:00.000Z', '2026-12-22T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-602' AND title = 'Themed word lists');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-22T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-602' AND title = 'Themed word lists' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Find a list, and themed lists in French and Arabic', 'Find a list, the first choice in Word list under Options, searches every word list by its name, its theme or a word it holds: type eagle and Birds of prey comes first. Accents and capitals need not be typed. The themed word lists come in French too, every one of them, from the chemical elements and the constellations to the dog and cat breeds, birds of prey from Aigle royal on, instruments, programming languages, the gods, the world''s languages and sports. Nine of the themes come in Arabic, the first themed lists written right to left: the elements from هيدروجين on, the constellations, the planets and moons, birds of prey, instruments, programming languages, the gods, languages and sports. The Arabic lists leave out the vowel marks and the stretching stroke, so each name is typed as it is usually written. Choose Themes under Kind on the word lists page to see every themed list in every language.', 'live', '["typing-test","library"]', NULL, NULL, 'release-603', 0, NULL, NULL, '2026-12-22T12:00:00.000Z', '2026-12-22T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-603' AND title = 'Find a list, and themed lists in French and Arabic');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-22T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-603' AND title = 'Find a list, and themed lists in French and Arabic' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'The name, free to use', 'The license page says the name GuerillaType is free for anyone to use, with no trademark claimed and no patent held. The terms say what the license page says: the code, the words, the name and the pictures are all in the public domain. The privacy page says the site''s code is public, so anyone can read what it does with your data.', 'live', '["help"]', NULL, NULL, 'release-605', 0, NULL, NULL, '2026-12-22T12:00:00.000Z', '2026-12-22T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-605' AND title = 'The name, free to use');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-22T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-605' AND title = 'The name, free to use' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'The Scrabble trainer, from public-domain lists', 'The Scrabble trainer''s list has no repeated words. Every word in the Scrabble trainer now comes from a public-domain word list, so a few newer words, such as qi and za, are no longer in it.', 'live', '["library"]', NULL, NULL, 'release-606', 0, NULL, NULL, '2026-12-22T12:00:00.000Z', '2026-12-22T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-606' AND title = 'The Scrabble trainer, from public-domain lists');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-22T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-606' AND title = 'The Scrabble trainer, from public-domain lists' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'The Test sheet lines up again', 'On a phone, the settings in the Test sheet line up with the sheet''s heading again. The guide''s pictures of the Facts page and Word lists show the pages as they are now.', 'live', '["typing-test","help"]', NULL, NULL, 'release-610', 0, NULL, NULL, '2026-12-22T12:00:00.000Z', '2026-12-22T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-610' AND title = 'The Test sheet lines up again');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-22T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-610' AND title = 'The Test sheet lines up again' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'One page for each theme, in its languages', 'Each themed word list has one page, with Language under its name: open Birds of prey, choose Spanish, and Águila real leads the list. The language you choose is kept for the next theme you open, and for Find a list in the typing test. The themes come in Italian, Portuguese, Dutch, Polish, Russian, Turkish and Indonesian too, beside English, Spanish, French, German and Arabic, wherever enough of the names are known in that language. Favorite a word list behind its information button. Your favorites, then the five lists you typed last, lead the word lists page and Find a list, which now shows every list in a language by family before you type a word. Every list whose name states a size holds that many words. English 50k was 104 short and English 20k was 17 short, and six lists in other languages were short by one to nine. Each now has real words added at its end. The themed lists in Arabic run right to left in the test, as they should have from the start.', 'live', '["typing-test","library"]', NULL, NULL, 'release-614', 0, NULL, NULL, '2026-12-22T12:00:00.000Z', '2026-12-22T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-614' AND title = 'One page for each theme, in its languages');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-22T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-614' AND title = 'One page for each theme, in its languages' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Medical words by the thousand', 'Medicine and the body, eleven word lists with more than 17,000 different entries in English, where there were 203 words. They hold diseases, medicines by generic name, procedures and tests, instruments, symptoms, specialties, anatomy, muscles, bones, cell types and enzymes. The long ones open on the 300 best known names, and the menu above them chooses all, so a first lesson in medical typing and a day of transcription can use the same list. Find a list offers both. Most of them come in Spanish, French, German, Italian, Portuguese, Dutch, Polish, Russian, Turkish, Indonesian and Arabic too, wherever enough of the names are known. They are words to type, not medical advice. Birds of prey has 598 names in English, up from 251, more in Spanish, French and Portuguese, and a list of its own for the scientific names, from Aquila chrysaetos on. Report a word is in plain sight under the words of every themed list, and beside a search that finds nothing. A theme''s page shows its first 240 names, and More brings the rest, so a long one is short to read.', 'live', '["typing-test","library"]', NULL, NULL, 'release-615', 0, NULL, NULL, '2026-12-22T12:00:00.000Z', '2026-12-22T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-615' AND title = 'Medical words by the thousand');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-12-22T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-615' AND title = 'Medical words by the thousand' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
