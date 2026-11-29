-- The features of accounts alone, as Live posts (scripts/board-past-releases.mjs; do not edit by hand).
-- Apply on the day accounts launch (TODO.md, section 5), after board-past-releases.sql:
--   npx wrangler d1 execute guerillatype --remote --file=seeds/board-past-releases-accounts.sql

-- Posts already on the board, moved to Live.
UPDATE board_posts SET status = 'live', changelog = 'release-95', updated_at = '2026-11-21T12:00:00.000Z' WHERE id = 3 AND status <> 'live';
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-21T12:00:00.000Z' FROM board_posts
  WHERE id = 3 AND changelog = 'release-95' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = 3 AND u.status = 'live');
UPDATE board_posts SET status = 'live', changelog = 'release-95', updated_at = '2026-11-21T12:00:00.000Z' WHERE id = 7 AND status <> 'live';
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-21T12:00:00.000Z' FROM board_posts
  WHERE id = 7 AND changelog = 'release-95' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = 7 AND u.status = 'live');
UPDATE board_posts SET status = 'live', changelog = 'release-96', updated_at = '2026-11-21T12:00:00.000Z' WHERE id = 13 AND status <> 'live';
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-21T12:00:00.000Z' FROM board_posts
  WHERE id = 13 AND changelog = 'release-96' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = 13 AND u.status = 'live');
UPDATE board_posts SET status = 'live', changelog = 'release-96', updated_at = '2026-11-21T12:00:00.000Z' WHERE id = 14 AND status <> 'live';
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-21T12:00:00.000Z' FROM board_posts
  WHERE id = 14 AND changelog = 'release-96' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = 14 AND u.status = 'live');
UPDATE board_posts SET status = 'live', changelog = 'release-96', updated_at = '2026-11-21T12:00:00.000Z' WHERE id = 15 AND status <> 'live';
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-21T12:00:00.000Z' FROM board_posts
  WHERE id = 15 AND changelog = 'release-96' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = 15 AND u.status = 'live');
UPDATE board_posts SET status = 'live', changelog = 'release-96', updated_at = '2026-11-21T12:00:00.000Z' WHERE id = 16 AND status <> 'live';
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-21T12:00:00.000Z' FROM board_posts
  WHERE id = 16 AND changelog = 'release-96' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = 16 AND u.status = 'live');
UPDATE board_posts SET status = 'live', changelog = 'release-97', updated_at = '2026-11-21T12:00:00.000Z' WHERE id = 17 AND status <> 'live';
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-21T12:00:00.000Z' FROM board_posts
  WHERE id = 17 AND changelog = 'release-97' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = 17 AND u.status = 'live');
UPDATE board_posts SET status = 'live', changelog = 'release-98', updated_at = '2026-11-21T12:00:00.000Z' WHERE id = 12 AND status <> 'live';
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-21T12:00:00.000Z' FROM board_posts
  WHERE id = 12 AND changelog = 'release-98' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = 12 AND u.status = 'live');

-- 125 new posts, one feature each, oldest first.
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Compete in the menu', 'Compete became a menu of its own, with the leaderboards and the ranked runs.', 'live', '["compete","settings"]', NULL, NULL, 'release-4', 0, NULL, NULL, '2026-11-12T12:00:00.000Z', '2026-11-12T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-4' AND title = 'Compete in the menu');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-12T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-4' AND title = 'Compete in the menu' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Sign in from the header', 'A sign-in button sat at the top right of the header, on a phone too, and showed when you were signed in.', 'live', '["compete","settings"]', NULL, NULL, 'release-4', 0, NULL, NULL, '2026-11-12T12:00:00.000Z', '2026-11-12T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-4' AND title = 'Sign in from the header');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-12T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-4' AND title = 'Sign in from the header' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Share your profile', 'With a public profile, Share your profile, on the Account card, shares its address.', 'live', '["settings","sharing"]', NULL, NULL, 'release-5', 0, NULL, NULL, '2026-11-12T12:00:00.000Z', '2026-11-12T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-5' AND title = 'Share your profile');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-12T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-5' AND title = 'Share your profile' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Site totals', 'A public page, Site totals, under Compete: runs, characters and time typed by everyone, for today, the last seven days, this year and all time. Each run sends a short anonymous record when it ends, with no name, no account and nothing typed. With Count my visits off, Do Not Track or Global Privacy Control, nothing is sent, and no figure from fewer than ten runs is shown.', 'live', '["compete","stats"]', NULL, NULL, 'release-19', 0, NULL, NULL, '2026-11-13T12:00:00.000Z', '2026-11-13T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-19' AND title = 'Site totals');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-13T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-19' AND title = 'Site totals' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'A daily board for each language', 'A daily board for each language with a list of its 1,000 most common words, each with its own daily text, beside English. Every daily board resets at midnight UTC, and the board says when in your own time. The board page opens with where you stand, then your best and the distance to the next place.', 'live', '["compete","languages"]', NULL, NULL, 'release-22', 0, NULL, NULL, '2026-11-13T12:00:00.000Z', '2026-11-13T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-22' AND title = 'A daily board for each language');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-13T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-22' AND title = 'A daily board for each language' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'A board for the text of the year', 'A board for the text of the year, starting empty on January 1.', 'live', '["compete","languages"]', NULL, NULL, 'release-22', 0, NULL, NULL, '2026-11-13T12:00:00.000Z', '2026-11-13T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-22' AND title = 'A board for the text of the year');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-13T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-22' AND title = 'A board for the text of the year' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Public profiles you shape', 'A public profile gained Show on my page: switch each part on or off. The library, achievements and favorites start off. The library part shows each book you typed in, with its cover and how far you typed it. Achievements show as badges in your theme''s colors, with up to three pinned first, and favorites hold a book, a layout, a language and up to three modifiers. A part you leave off is not sent at all.', 'live', '["profiles"]', NULL, NULL, 'release-23', 0, NULL, NULL, '2026-11-13T12:00:00.000Z', '2026-11-13T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-23' AND title = 'Public profiles you shape');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-13T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-23' AND title = 'Public profiles you shape' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Passkeys', 'Signed in, Add a passkey makes one on your device. Sign in with a passkey then signs you in with your fingerprint, face or screen lock. Every account keeps its email address, so the emailed link is the way back if a device is lost. An account holds up to 10 passkeys.', 'live', '["profiles"]', NULL, NULL, 'release-28', 0, NULL, NULL, '2026-11-13T12:00:00.000Z', '2026-11-13T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-28' AND title = 'Passkeys');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-13T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-28' AND title = 'Passkeys' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Pages of their own for your account', 'Your account has pages of its own under You: Account, Friends and Your public page.', 'live', '["typing-test","settings","stats","look-and-sound"]', NULL, NULL, 'quieter-site', 0, NULL, NULL, '2026-11-14T12:00:00.000Z', '2026-11-14T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'quieter-site' AND title = 'Pages of their own for your account');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-14T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'quieter-site' AND title = 'Pages of their own for your account' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Leaderboards for the week, the month and the season', 'Each board is kept for this week, this month, this season and all time, and arrows go back to the ones that have closed. The test, the window, the language, the layout and who is shown are chosen in one Filters sheet.', 'live', '["compete","languages"]', NULL, NULL, 'release-31', 0, NULL, NULL, '2026-11-14T12:00:00.000Z', '2026-11-14T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-31' AND title = 'Leaderboards for the week, the month and the season');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-14T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-31' AND title = 'Leaderboards for the week, the month and the season' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'A board for each language and layout', 'Every ranked test has a board in each language, and each keyboard layout has its own.', 'live', '["compete","languages"]', NULL, NULL, 'release-31', 0, NULL, NULL, '2026-11-14T12:00:00.000Z', '2026-11-14T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-31' AND title = 'A board for each language and layout');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-14T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-31' AND title = 'A board for each language and layout' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'More ranked runs', 'Many more ranked runs: from 15 seconds to 10 minutes, from 10 words to 500, quotes, and a new Weekly challenge from a book in the library. A ranked run needs 95% accuracy or better, and its speed counts only correct characters.', 'live', '["compete","languages"]', NULL, NULL, 'release-31', 0, NULL, NULL, '2026-11-14T12:00:00.000Z', '2026-11-14T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-31' AND title = 'More ranked runs');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-14T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-31' AND title = 'More ranked runs' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'How many on the board you were faster than', 'After a run with a ranked run''s setup, the card says how many people on that board you were faster than.', 'live', '["compete","languages"]', NULL, NULL, 'release-31', 0, NULL, NULL, '2026-11-14T12:00:00.000Z', '2026-11-14T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-31' AND title = 'How many on the board you were faster than');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-14T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-31' AND title = 'How many on the board you were faster than' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Play beside every leaderboard', 'Every leaderboard has a Play button beside its name. It starts a ranked run of that board''s test on your own keyboard layout.', 'live', '["library"]', NULL, NULL, 'release-34', 0, NULL, NULL, '2026-11-14T12:00:00.000Z', '2026-11-14T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-34' AND title = 'Play beside every leaderboard');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-14T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-34' AND title = 'Play beside every leaderboard' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'The inbox', 'You has an Inbox, first in its list, for race notices, reactions, runs a friend sent you, and duels. Switches on the Inbox page choose what reaches you, and a notice is deleted after 30 days.', 'live', '["friends"]', NULL, NULL, 'release-35', 0, NULL, NULL, '2026-11-15T12:00:00.000Z', '2026-11-15T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-35' AND title = 'The inbox');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-15T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-35' AND title = 'The inbox' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Duels', 'Duel a friend: you both type the same 25 words within a day.', 'live', '["friends"]', NULL, NULL, 'release-35', 0, NULL, NULL, '2026-11-15T12:00:00.000Z', '2026-11-15T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-35' AND title = 'Duels');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-15T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-35' AND title = 'Duels' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Send to a friend', 'Send to a friend, in the results card''s More, sends your run to a friend to type.', 'live', '["friends"]', NULL, NULL, 'release-35', 0, NULL, NULL, '2026-11-15T12:00:00.000Z', '2026-11-15T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-35' AND title = 'Send to a friend');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-15T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-35' AND title = 'Send to a friend' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Reactions', 'React to a notice with one of a few set phrases, such as Good game.', 'live', '["friends"]', NULL, NULL, 'release-35', 0, NULL, NULL, '2026-11-15T12:00:00.000Z', '2026-11-15T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-35' AND title = 'Reactions');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-15T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-35' AND title = 'Reactions' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Your endurance on your public page', 'Your public page can show your best speed held for 1 to 60 minutes. Show my endurance is off until you choose it.', 'live', '["profiles","compete"]', NULL, NULL, 'release-36', 0, NULL, NULL, '2026-11-15T12:00:00.000Z', '2026-11-15T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-36' AND title = 'Your endurance on your public page');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-15T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-36' AND title = 'Your endurance on your public page' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Your places on your public page', 'It can also show your best five leaderboard places, and how your best place moved over time. The record of places starts when you turn on Show my leaderboard places, and is deleted at once when you turn it off.', 'live', '["profiles","compete"]', NULL, NULL, 'release-36', 0, NULL, NULL, '2026-11-15T12:00:00.000Z', '2026-11-15T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-36' AND title = 'Your places on your public page');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-15T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-36' AND title = 'Your places on your public page' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'A board for every quote', 'Every quote has a leaderboard for runs typed with the plain key. See the board is in the quote''s More. Race sits beside Watch on a board entry, so you can type against that run as it was typed.', 'live', '["compete"]', NULL, NULL, 'release-37', 0, NULL, NULL, '2026-11-15T12:00:00.000Z', '2026-11-15T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-37' AND title = 'A board for every quote');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-15T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-37' AND title = 'A board for every quote' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'The rating', 'Rating, under Compete, shows your rating and tier for the season, from your quotes and passages. A season is a calendar quarter. Nobody else sees your rating until you turn on Show my rating.', 'live', '["compete"]', NULL, NULL, 'release-37', 0, NULL, NULL, '2026-11-15T12:00:00.000Z', '2026-11-15T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-37' AND title = 'The rating');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-15T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-37' AND title = 'The rating' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'The friends feed', 'Friends opens on what your friends did in the last 14 days: new personal bests, books finished and achievements earned. Share with friends is off until you turn it on, and you choose what goes.', 'live', '["friends"]', NULL, NULL, 'release-39', 0, NULL, NULL, '2026-11-15T12:00:00.000Z', '2026-11-15T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-39' AND title = 'The friends feed');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-15T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-39' AND title = 'The friends feed' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Groups', 'Groups, under Compete: a small group of friends, up to eight, who see each other''s time typed this week.', 'live', '["friends"]', NULL, NULL, 'release-39', 0, NULL, NULL, '2026-11-15T12:00:00.000Z', '2026-11-15T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-39' AND title = 'Groups');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-15T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-39' AND title = 'Groups' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Study partners', 'Study partner: when you both ask, the top of You shows whether your partner typed today.', 'live', '["friends"]', NULL, NULL, 'release-39', 0, NULL, NULL, '2026-11-15T12:00:00.000Z', '2026-11-15T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-39' AND title = 'Study partners');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-15T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-39' AND title = 'Study partners' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Books together', 'Books together: type a book from the library with a friend and see each other''s chapter.', 'live', '["friends"]', NULL, NULL, 'release-39', 0, NULL, NULL, '2026-11-15T12:00:00.000Z', '2026-11-15T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-39' AND title = 'Books together');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-15T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-39' AND title = 'Books together' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Send a phrase', 'Send a phrase sends one of the site''s short phrases to a friend''s inbox.', 'live', '["friends"]', NULL, NULL, 'release-39', 0, NULL, NULL, '2026-11-15T12:00:00.000Z', '2026-11-15T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-39' AND title = 'Send a phrase');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-15T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-39' AND title = 'Send a phrase' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'problems', 'Invitations reach the inbox', 'An invitation to a group, an ask to be study partners, and an ask to type a book together each leave a notice in your inbox, with Open. Before, nothing told you they were there.', 'live', '["friends"]', NULL, NULL, 'fix-inbox-asks', 0, NULL, NULL, '2026-11-15T12:00:00.000Z', '2026-11-15T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'fix-inbox-asks' AND title = 'Invitations reach the inbox');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-15T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'fix-inbox-asks' AND title = 'Invitations reach the inbox' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Your handle on a run you share', 'Signed in, a run you share names you, with your handle. Share without my name, on the share sheet, leaves the name out.', 'live', '["profiles","sharing"]', NULL, NULL, 'release-41b', 0, NULL, NULL, '2026-11-15T12:00:00.000Z', '2026-11-15T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-41b' AND title = 'Your handle on a run you share');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-15T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-41b' AND title = 'Your handle on a run you share' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Your account keeps more', 'Each profile joins your account when you sign in, with a switch to keep one on this device only. Your word lists and your texts come with your account to every device you sign in on, up to 100,000 characters a text and 1,000,000 in all. A longer text stays on its device, marked so. Highlights and notes on your own texts, and the replay of each personal best, come along too. You can delete a short link from any device you sign in on.', 'live', '["profiles","your-texts"]', NULL, NULL, 'release-41c', 0, NULL, NULL, '2026-11-15T12:00:00.000Z', '2026-11-15T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-41c' AND title = 'Your account keeps more');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-15T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-41c' AND title = 'Your account keeps more' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'A group race', 'The person who made a group can start a race. The site picks 25 common words, and each member types them once within a day. Each member gets a notice in the inbox, with Type it. The others'' speeds show once you have typed it, and to everyone once the day ends. Compete has a Group race row, shown once you are in a group.', 'live', '["compete","friends"]', NULL, NULL, 'release-41e', 0, NULL, NULL, '2026-11-15T12:00:00.000Z', '2026-11-15T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-41e' AND title = 'A group race');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-15T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-41e' AND title = 'A group race' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Pins on every device', 'Signed in, your pins go to your other devices. A pin of one of your own texts stays on its device, and so does the list of what you started.', 'live', '["typing-test","profiles","settings","games"]', NULL, NULL, 'release-43', 0, NULL, NULL, '2026-11-15T12:00:00.000Z', '2026-11-15T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-43' AND title = 'Pins on every device');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-15T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-43' AND title = 'Pins on every device' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Replies in the inbox', 'Signed in, your account keeps your messages, and my reply puts a notice in your inbox.', 'live', '["help","profiles"]', NULL, NULL, 'release-46', 0, NULL, NULL, '2026-11-16T12:00:00.000Z', '2026-11-16T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-46' AND title = 'Replies in the inbox');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-16T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-46' AND title = 'Replies in the inbox' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'The typical typist', 'The pace cursor can race the typical typist: the middle speed of everyone who typed the same quote, poem, parable or idiom here. Choose it in Settings, under Pace cursor. It shows once 10 runs or more have typed the text, and never on your own texts. It keeps one speed for the whole test.', 'live', '["typing-test","compete"]', NULL, NULL, 'release-51', 0, NULL, NULL, '2026-11-16T12:00:00.000Z', '2026-11-16T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-51' AND title = 'The typical typist');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-16T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-51' AND title = 'The typical typist' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'You are not alone', 'After a new personal best, the results card can say how many others set one today, such as "41 others set a personal best today." It shows only when they are 10 or more. A run counts toward it by a single mark that it was a personal best, with nothing about the run. Turning off Count my visits, in Settings, keeps your runs out.', 'live', '["typing-test","compete"]', NULL, NULL, 'release-52', 0, NULL, NULL, '2026-11-16T12:00:00.000Z', '2026-11-16T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-52' AND title = 'You are not alone');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-16T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-52' AND title = 'You are not alone' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Words everyone misses', 'Drills can show Words everyone misses: the 20 words people mistyped most here last week, in the language of your word list. A new set comes every Monday. The Today page can show the hardest word of the day. A word counts once 10 runs or more have missed it, and a language needs 20 such words before either shows. Only words of the site''s own word lists count, never a book, a quote or your own texts. Turning off Count my visits, in Settings, keeps your runs out.', 'live', '["lessons","typing-test"]', NULL, NULL, 'release-53', 0, NULL, NULL, '2026-11-16T12:00:00.000Z', '2026-11-16T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-53' AND title = 'Words everyone misses');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-16T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-53' AND title = 'Words everyone misses' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'A daily result to share', 'When you finish the Daily, its card shows a picture of the run: your speed, your accuracy and a block for each word, filled when clean and hollow when missed. The picture has the day on it, and no name and none of the words. Share sends it with a link to the Daily, or copies or saves it.', 'live', '["compete","sharing"]', NULL, NULL, 'release-56', 0, NULL, NULL, '2026-11-16T12:00:00.000Z', '2026-11-16T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-56' AND title = 'A daily result to share');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-16T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-56' AND title = 'A daily result to share' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Suggest to a friend', 'Suggest to a friend sends a friend one of the site''s books, quotes, poems, shelves, themes or tests. It sits on a book''s details, in the More of a poem, a quote and a test, in a shelf''s Filters, and in Settings, under Look. Suggest something, in a friend''s sheet on People, opens the Library; press a book to send it to them. A suggestion arrives in the inbox with Open, and a theme with Use it. It holds only the site''s own thing, never words of anybody''s. Suggestions from friends is a switch on the Inbox page, off until you turn it on. Each person can send five a day.', 'live', '["friends","library"]', NULL, NULL, 'release-57', 0, NULL, NULL, '2026-11-16T12:00:00.000Z', '2026-11-16T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-57' AND title = 'Suggest to a friend');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-16T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-57' AND title = 'Suggest to a friend' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Handicap duels', 'Duel opens a new duel with a Handicap switch. With it on, each of you is scored against your own recent average, so a beginner and an expert can duel fairly. The one who beats their average by the larger share wins, and the result says so in one line, with Details for the speeds. A handicap duel waits in your friend''s inbox until they accept it or decline it. Neither of you sees the other''s average until both have typed it.', 'live', '["friends","compete"]', NULL, NULL, 'release-58', 0, NULL, NULL, '2026-11-16T12:00:00.000Z', '2026-11-16T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-58' AND title = 'Handicap duels');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-16T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-58' AND title = 'Handicap duels' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Votes on posts', 'Vote for the posts on Ideas and problems you want most, with an account at least a day old. Press Vote again to take it back. Only the count shows, from 10 votes, never who voted. Sort the board by Most votes.', 'live', '["help","profiles"]', NULL, NULL, 'release-48', 0, NULL, NULL, '2026-11-16T12:00:00.000Z', '2026-11-16T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-48' AND title = 'Votes on posts');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-16T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-48' AND title = 'Votes on posts' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Following a post', 'Follow a post, and your inbox tells you when its status changes or I add an update. A vote follows the post too, and Posts you follow, in the inbox, turns these notices off.', 'live', '["help","profiles"]', NULL, NULL, 'release-48', 0, NULL, NULL, '2026-11-16T12:00:00.000Z', '2026-11-16T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-48' AND title = 'Following a post');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-16T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-48' AND title = 'Following a post' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Vote from the contact page', 'Signed in, you can vote for one of those posts right there. A vote follows the post.', 'live', '["help"]', NULL, NULL, 'release-50', 0, NULL, NULL, '2026-11-16T12:00:00.000Z', '2026-11-16T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-50' AND title = 'Vote from the contact page');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-16T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-50' AND title = 'Vote from the contact page' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Most improved', 'Most improved, under Compete, ranks the week''s largest gains over each typist''s own speed in the four weeks before, so a beginner can win it. It counts ranked runs the server replayed, and lists the top 20 by handle and gain. You need 5 ranked runs this week and 5 in the four weeks before. Until then the page says how many you still need, and only you see your own gain, best and average.', 'live', '["compete"]', NULL, NULL, 'release-54', 0, NULL, NULL, '2026-11-16T12:00:00.000Z', '2026-11-16T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-54' AND title = 'Most improved');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-16T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-54' AND title = 'Most improved' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'A crowd of ghosts on the daily text', 'A crowd of ghosts: on the daily text, up to four faint cursors race with you. Each is a run already sent to today''s daily board, near your speed, with no name. You need no account to race them. The ranked Daily has them too. Ghosts on the daily text, in Settings under While you type, turns them off.', 'live', '["typing-test","compete"]', NULL, NULL, 'release-59', 0, NULL, NULL, '2026-11-16T12:00:00.000Z', '2026-11-16T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-59' AND title = 'A crowd of ghosts on the daily text');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-16T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-59' AND title = 'A crowd of ghosts on the daily text' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'A rival', 'Rival, under You, pairs you with a typist near your speed once you turn on Find me a rival. It is off until you do, and a new pairing comes once a week, on Monday. You see your rival''s handle, their speed this week, the change since last week and whether they practiced today, and they see the same about you. Your rival has a row on Compete too. Neither of you can send the other anything, and either of you can end the pairing at once.', 'live', '["compete"]', NULL, NULL, 'release-60', 0, NULL, NULL, '2026-11-16T12:00:00.000Z', '2026-11-16T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-60' AND title = 'A rival');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-16T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-60' AND title = 'A rival' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'People like you', 'People like you, in Stats, shows how typists who started at your speed went on over their first five weeks: the middle speed of their group in each week, with your own line beside it. Started at chooses another starting speed, and anyone can open the page. A group of fewer than 10 people is not shown, so no line can point to one person, and nobody else sees your line. Turning off Count my visits, in Settings, keeps your profile out of these.', 'live', '["stats","compete"]', NULL, NULL, 'release-61', 0, NULL, NULL, '2026-11-16T12:00:00.000Z', '2026-11-16T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-61' AND title = 'People like you');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-16T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-61' AND title = 'People like you' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'What most people share, on Site totals', 'The site totals page ends with the achievements held by the most people, the books most often read to their end, and the hardest letter pairs, each from 10 people or more.', 'live', '["stats","compete"]', NULL, NULL, 'release-61', 0, NULL, NULL, '2026-11-16T12:00:00.000Z', '2026-11-16T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-61' AND title = 'What most people share, on Site totals');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-16T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-61' AND title = 'What most people share, on Site totals' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Shared achievements', 'Four achievements you earn with a friend, both at the same moment: First duel and Ten duels finished, from duels you both type, and A chapter side by side and A book side by side, from a book you type together. Achievements, in Stats, has a group for each friend, Together with their handle, with how far along each one is. Nothing is taken away once earned. Whoever finishes a duel sees what you both earned on the result, and the other hears in the inbox.', 'live', '["friends","stats"]', NULL, NULL, 'release-62', 0, NULL, NULL, '2026-11-16T12:00:00.000Z', '2026-11-16T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-62' AND title = 'Shared achievements');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-16T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-62' AND title = 'Shared achievements' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Weekly leagues', 'Weekly leagues, under Compete. Join, and each Monday I place you on a board of about 30 typists near your speed, in a league named for the rating''s tiers, from Bronze to Diamond. Your best ranked run of the week is your score. When the week ends, the top 5 move up a league and the bottom 5 move down, and a week without a ranked run keeps your league. Others on your board see only your handle and your best speed of the week. Leave weekly leagues takes you out at once.', 'live', '["compete"]', NULL, NULL, 'release-55', 0, NULL, NULL, '2026-11-16T12:00:00.000Z', '2026-11-16T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-55' AND title = 'Weekly leagues');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-16T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-55' AND title = 'Weekly leagues' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'A weekly typing hour', 'Weekly hour. Every Sunday from 16:00 to 17:00 UTC, everyone types the same 60 seconds of text, and the results appear when the hour closes. The page shows it in your own time, and signed in, Compete counts down to it. Anyone can type the hour''s text. With an account, you have one ranked run each hour, and the board shows the top ten and your own place once 10 or more have typed it.', 'live', '["compete"]', NULL, NULL, 'release-63', 0, NULL, NULL, '2026-11-16T12:00:00.000Z', '2026-11-16T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-63' AND title = 'A weekly typing hour');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-16T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-63' AND title = 'A weekly typing hour' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'A site-wide book', 'This season''s book, under Library, is one book everyone types together, a chapter at a time. Its page shows how far the whole site has come and the chapter now open. The first is *Alice''s Adventures in Wonderland*. A run of the open chapter adds the characters you typed correctly, and the next chapter opens once the site has typed the open one through. The results card says what your run added. Only totals are counted, never names.', 'live', '["library"]', NULL, NULL, 'release-64', 0, NULL, NULL, '2026-11-16T12:00:00.000Z', '2026-11-16T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-64' AND title = 'A site-wide book');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-16T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-64' AND title = 'A site-wide book' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Teams by bandana color', 'Teams: join Red, Gold, Green or Blue, or press Choose for me and the site picks one for you. Signed in, Your team on Compete opens it. Each week a team''s score is the characters its members typed correctly in ranked runs, duels and group races, divided by the number who typed, so a bigger team has no edge. Only the scores show. Nobody sees who is on a team, and you can change team once a season.', 'live', '["compete"]', NULL, NULL, 'release-65', 0, NULL, NULL, '2026-11-16T12:00:00.000Z', '2026-11-16T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-65' AND title = 'Teams by bandana color');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-16T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-65' AND title = 'Teams by bandana color' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Reading together in a group', 'Reading together, from each group on Groups. The person who made the group chooses a book of the library, and a new chapter opens each Monday. Each member sees the others'' chapter, with a bar for how far each has come. The chapters before this week''s stay open for anyone behind. When everyone in the group has typed the book to its end, the group earns a mark. Only the people in the group see any of it.', 'live', '["compete","friends","library"]', NULL, NULL, 'release-66', 0, NULL, NULL, '2026-11-16T12:00:00.000Z', '2026-11-16T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-66' AND title = 'Reading together in a group');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-16T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-66' AND title = 'Reading together in a group' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Group against group', 'The group league places groups each week by their members'' ranked runs. Each group on Groups has a Group league row that opens it. The person who made a group of 5 or more turns it on. It is off until they do, and a group that is off is seen only by its members. A group''s score is the characters its members typed correctly that week, divided by the number of members, so a bigger group has no edge. Nobody sees who is in a group, or how many. Until a group first enters, the person who made it can get a new name for it.', 'live', '["compete"]', NULL, NULL, 'release-67', 0, NULL, NULL, '2026-11-16T12:00:00.000Z', '2026-11-16T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-67' AND title = 'Group against group');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-16T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-67' AND title = 'Group against group' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Brackets of duels', 'The person who made a group can start a bracket of duels. Everyone in the group is drawn into it at random, and the winner of each duel goes through to the next round. A round lasts three days. If only one of two has typed their duel by then, that one goes through, and if neither has, the site picks one, so a bracket always ends. The handicap, which scores each player against their own average, is off in a bracket unless the person who made the group turns it on. Anyone can leave a bracket or a relay at any time. In a bracket, their opponent goes through; in a relay, the next member takes their part. Each group on Groups has a Bracket row and a Relay row, and your inbox says when it is your turn.', 'live', '["compete"]', NULL, NULL, 'release-68', 0, NULL, NULL, '2026-11-16T12:00:00.000Z', '2026-11-16T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-68' AND title = 'Brackets of duels');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-16T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-68' AND title = 'Brackets of duels' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Relays', 'A relay splits 100 common words into one part for each member, in a random order. Each types their part in turn, and the relay''s time is the sum of the parts.', 'live', '["compete"]', NULL, NULL, 'release-68', 0, NULL, NULL, '2026-11-16T12:00:00.000Z', '2026-11-16T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-68' AND title = 'Relays');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-16T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-68' AND title = 'Relays' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'A shared boss', 'A group can fight a boss from Boss Battle together. The person who made the group picks it, and it comes every week, Monday to Sunday, until they stop it. Ranked runs, duels and group races do damage: one point for each character typed correctly, up to 500 a run. The boss has 2,000 health for each member, so a small group can win. Each of you sees the group''s total and your own part, never anyone else''s. A boss that falls by Sunday leaves a mark on the group, and a boss that stands costs nothing.', 'live', '["compete","friends","games"]', NULL, NULL, 'release-69', 0, NULL, NULL, '2026-11-16T12:00:00.000Z', '2026-11-16T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-69' AND title = 'A shared boss');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-16T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-69' AND title = 'A shared boss' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Family groups', 'Families, from Groups. An adult in the household makes a family, and the site gives it a name, a goal in minutes a week each, and a code that works once and ends in seven days. Someone 13 or older joins with their account. A younger child joins with the code and no account. Everyone is told before they join that the person who made the family sees their minutes this week, their speed and accuracy, and whether they met the goal. Nothing they type. The person who made the family can set one piece of work, as a teacher can for a class. Anyone can leave at any time.', 'live', '["compete","friends"]', NULL, NULL, 'release-70', 0, NULL, NULL, '2026-11-16T12:00:00.000Z', '2026-11-16T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-70' AND title = 'Family groups');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-16T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-70' AND title = 'Family groups' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Votes with fixed answers', 'A vote at the top of Ideas and problems asks one question of mine at a time, such as which keyboard layout you use, with fixed answers to choose from. With an account at least a day old, you can vote once on each question. You see the results after you vote, and everyone sees them once the vote closes, as a share of the votes for each answer. There is no result from fewer than 10 votes, and nobody''s vote is shown to anyone. Nothing kept joins your account to your answer, so a vote cannot be changed, and the check beside your answer is kept on your device only.', 'live', '["help"]', NULL, NULL, 'release-71', 0, NULL, NULL, '2026-11-16T12:00:00.000Z', '2026-11-16T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-71' AND title = 'Votes with fixed answers');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-16T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-71' AND title = 'Votes with fixed answers' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'A few minutes ago', 'The site totals page has one line under its title that says what someone did a few minutes ago, such as "Someone finished *Moby-Dick* a few minutes ago." It can also say that someone set a personal best or passed a lesson stage. The line names no one, no place and none of your texts, and it shows something only once it is five minutes old, on a day of 10 finished runs or more. It is set when the page opens and does not move. Reading a book of the library to its end, or passing the last lesson of a stage, counts toward it. Turning off Count my visits, in Settings, keeps yours out.', 'live', '["compete","library","lessons"]', NULL, NULL, 'release-72', 0, NULL, NULL, '2026-11-16T12:00:00.000Z', '2026-11-16T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-72' AND title = 'A few minutes ago');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-16T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-72' AND title = 'A few minutes ago' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'A private progress link', 'Share my progress, in Stats, makes a link to a page of a few of your stats for a teacher, a parent, or a friend: your weakest keys, your speed and accuracy, and the days you practiced. You need no account. The page shows nothing you typed, none of your own texts, and not your name. Nobody can change it, and it is never listed or searched. A link lasts 30 days. Update with my latest stats starts the days again, and Withdraw ends it at once.', 'live', '["stats","sharing"]', NULL, NULL, 'release-73', 0, NULL, NULL, '2026-11-16T12:00:00.000Z', '2026-11-16T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-73' AND title = 'A private progress link');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-16T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-73' AND title = 'A private progress link' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Compete in three groups', 'Compete has three groups: Boards, This week and Together. Weekly hour, Your rival and Teams are rows of their own. Signed in, Your rival says whether your rival practiced today, and Teams says where your team stands this week. Site totals moved to Library, in The whole site, beside Today, Shelves and This season''s book. Your rival moved from You to Compete, and Share my progress is under You too. Each group on Groups has a Group race row, beside Reading together and the rest of what a group does.', 'live', '["help"]', NULL, NULL, 'release-76', 0, NULL, NULL, '2026-11-16T12:00:00.000Z', '2026-11-16T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-76' AND title = 'Compete in three groups');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-16T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-76' AND title = 'Compete in three groups' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Popular passages', 'A book''s details show its three most popular passages: the ones highlighted or typed to the end on the most devices. Each opens a test of that passage alone. Count passages, in Settings under Privacy, is off until you turn it on. On, a passage you highlight or type to the end counts once on this device, by the book and the passage''s number, never the words or your name. Nothing is counted while Count my visits is off, and a passage shows only once it has been counted 10 times.', 'live', '["library","settings"]', NULL, NULL, 'release-74', 0, NULL, NULL, '2026-11-16T12:00:00.000Z', '2026-11-16T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-74' AND title = 'Popular passages');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-16T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-74' AND title = 'Popular passages' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Classes', 'Classes, from Groups. A teacher makes a class after ticking that they are a teacher, or another adult in charge of the pupils, and the site gives it a name and a code. Pupils join with the code and need no account. The site picks each pupil''s name, which only the teacher and that pupil see. The teacher sees each pupil''s lessons passed, speed and accuracy, minutes this week and five weakest keys, and nothing they type. The teacher can set one piece of work: a lesson stage, a test, Training or adaptive practice. It shows at the top of each pupil''s Practice until they have done it. An account is for people 13 or older. The first time you sign in on a browser, the site asks, and keeps only your answer.', 'live', '["lessons","compete"]', NULL, NULL, 'release-75', 0, NULL, NULL, '2026-11-16T12:00:00.000Z', '2026-11-16T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-75' AND title = 'Classes');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-16T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-75' AND title = 'Classes' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Notifications on your devices', 'Signed in, the site can tell your phone or computer when something arrives in your inbox, even with the site closed. It is off until you turn it on, on each device. The inbox offers it once something has arrived, and Settings, under Account, has it always. Your browser asks for permission only after you press Turn on. Five switches choose what notifies you: duels and races, replies to your messages and asks from friends start on; reactions and runs, and board news, start off. A notification says who and what, never what anybody typed. Pressing it opens that notice in your inbox. At most one comes every 15 minutes, with more gathered into one, and none in your quiet hours, 10 PM to 8 AM unless you change them. On an iPhone or iPad, the inbox shows the two steps to add the site to your Home Screen, where notifications work.', 'live', '["friends","settings"]', NULL, NULL, 'release-78', 0, NULL, NULL, '2026-11-16T12:00:00.000Z', '2026-11-16T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-78' AND title = 'Notifications on your devices');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-16T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-78' AND title = 'Notifications on your devices' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Weekly leagues laid out like the other lists', 'Weekly leagues is laid out like the other lists: the information button beside the title, and a clear note with Start a ranked run when you have no board this week.', 'live', '["help","compete"]', NULL, NULL, 'small-fixes-november-16', 0, NULL, NULL, '2026-11-16T12:00:00.000Z', '2026-11-16T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'small-fixes-november-16' AND title = 'Weekly leagues laid out like the other lists');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-16T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'small-fixes-november-16' AND title = 'Weekly leagues laid out like the other lists' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Every leaderboard on one page', 'Leaderboards opens on every board at once, in five groups: Today, this week, and this year, Timed, Words, Quotes, and Code. Each board shows its leader, how many people are on it, and, signed in, your place. A board nobody has typed yet says so. One Language choice at the top sets the language of every board that has one, and the page remembers it. Press a board to open it, and All leaderboards to come back. Links to a board still open that board.', 'live', '["compete"]', NULL, NULL, 'release-81', 0, NULL, NULL, '2026-11-16T12:00:00.000Z', '2026-11-16T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-81' AND title = 'Every leaderboard on one page');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-16T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-81' AND title = 'Every leaderboard on one page' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Suggest to a friend on the results card', 'Suggest to a friend is on the results card now, in its More, beside Share.', 'live', '["typing-test"]', NULL, NULL, 'release-80', 0, NULL, NULL, '2026-11-17T12:00:00.000Z', '2026-11-17T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-80' AND title = 'Suggest to a friend on the results card');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-17T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-80' AND title = 'Suggest to a friend on the results card' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Add friend, wherever you see someone', 'Add friend sits on a public profile, in a leaderboard row''s sheet, beside a run''s typist, beside each member of your groups, and on a duel''s result. One press sends a friend request, and the button then says Request sent. A request reaches the other person''s inbox with Accept and Decline, and waits at the top of Friends too. Accept makes you friends. Decline ends it, and the one who asked is not told. The button says Friends once you are, and Accept request when they asked you first. It never shows on your own handle or for anyone either of you has blocked. One person can send you a request at most once in 30 days, and each one counts toward the 20 things an account can send a day.', 'live', '["friends","profiles"]', NULL, NULL, 'release-83', 0, NULL, NULL, '2026-11-17T12:00:00.000Z', '2026-11-17T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-83' AND title = 'Add friend, wherever you see someone');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-17T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-83' AND title = 'Add friend, wherever you see someone' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Ninety minutes before the leaderboards', 'Your runs go on the leaderboards once you have typed for 90 minutes in all, in any mode, in the profiles in your account. That holds for every board, a quote''s own board and the weekly hour included. Until then, your line on a board, the Ranked runs page and a ranked run''s card say how many minutes are left. Nothing more is sent to count them. A ranked run typed before the 90 minutes still counts toward them. It does not go on a board, then or later.', 'live', '["compete"]', NULL, NULL, 'release-84', 0, NULL, NULL, '2026-11-17T12:00:00.000Z', '2026-11-17T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-84' AND title = 'Ninety minutes before the leaderboards');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-17T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-84' AND title = 'Ninety minutes before the leaderboards' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'A test with a board''s settings is offered for it', 'Signed in, a time or word test on the main page with a ranked board''s exact settings is offered for that board. When it ends, its card offers Submit, as a ranked run''s does, so you need not open the ranked run first. Such a test types a text picked for the board beforehand and looks like any other. The first test after the page opens, and one that starts before that text arrives, are ordinary tests.', 'live', '["compete","typing-test"]', NULL, NULL, 'release-87', 0, NULL, NULL, '2026-11-17T12:00:00.000Z', '2026-11-17T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-87' AND title = 'A test with a board''s settings is offered for it');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-17T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-87' AND title = 'A test with a board''s settings is offered for it' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Time typed and skill boards', 'Time typed, a leaderboard of how long people typed, today, this week, this month and this year. It counts ranked runs, duels and group races the server replayed, at 95% accuracy or better, with no daily limit. Skill, a leaderboard of skill XP as it stands, by language and keyboard layout. The server works it out from your ranked runs of 30 seconds or more, so it can differ a little from the XP on your Stats. Both are on the leaderboards page, under Time and skill, with their leaders, how many are on them, and your place.', 'live', '["compete"]', NULL, NULL, 'release-88', 0, NULL, NULL, '2026-11-17T12:00:00.000Z', '2026-11-17T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-88' AND title = 'Time typed and skill boards');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-17T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-88' AND title = 'Time typed and skill boards' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Removed entries leave nothing behind', 'Remove my entries now takes your replays out of reach at once. No cache keeps a replay, so nobody can watch one after you remove it. A report on your leaderboard entry is now deleted 30 days after you remove the entry, or 180 days after it was made, whichever comes first. The privacy page says so under How long.', 'live', '["compete"]', NULL, NULL, 'release-89', 0, NULL, NULL, '2026-11-17T12:00:00.000Z', '2026-11-17T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-89' AND title = 'Removed entries leave nothing behind');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-17T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-89' AND title = 'Removed entries leave nothing behind' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Signing in, made plain', 'Sign in is a labeled button at the top of the page while you are signed out. The sign-in page opens with what an account adds, in three short lines. After you sign in, you are back on the page you started from. After a good run, a short card says what an account adds, at most once a week. Not now puts it away for good.', 'live', '["profiles"]', NULL, NULL, 'release-106', 0, NULL, NULL, '2026-11-21T12:00:00.000Z', '2026-11-21T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-106' AND title = 'Signing in, made plain');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-21T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-106' AND title = 'Signing in, made plain' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'The maker''s cursor in an open duel', 'When you take an open duel, a second cursor shows its maker''s run as they typed it, so you can see who is ahead as you go.', 'live', '["compete","friends"]', NULL, NULL, 'release-112', 0, NULL, NULL, '2026-11-21T12:00:00.000Z', '2026-11-21T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-112' AND title = 'The maker''s cursor in an open duel');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-21T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-112' AND title = 'The maker''s cursor in an open duel' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Rematch', 'Rematch, on a duel''s result and in the inbox: one press asks your friend to a new duel on a fresh text.', 'live', '["compete","friends"]', NULL, NULL, 'release-112', 0, NULL, NULL, '2026-11-21T12:00:00.000Z', '2026-11-21T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-112' AND title = 'Rematch');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-21T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-112' AND title = 'Rematch' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Best of three', 'Best of three, on the new-duel sheet: up to three duels on fresh texts, and the first to win two takes it. The result shows every round.', 'live', '["compete","friends"]', NULL, NULL, 'release-112', 0, NULL, NULL, '2026-11-21T12:00:00.000Z', '2026-11-21T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-112' AND title = 'Best of three');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-21T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-112' AND title = 'Best of three' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Previews that say who sent the link', 'The preview of an open duel''s link, where you post it, names its maker and their speed, such as "BrassKestrel482 challenges you: 87 wpm", with that speed on its card. The preview of a friend invite''s link names who invites you, such as "BrassKestrel482 invites you to GuerillaType".', 'live', '["friends","sharing"]', NULL, NULL, 'release-113', 0, NULL, NULL, '2026-11-21T12:00:00.000Z', '2026-11-21T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-113' AND title = 'Previews that say who sent the link');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-21T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-113' AND title = 'Previews that say who sent the link' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'A tour of the site', 'A tour of the site, from Take the tour in the guide or under Learn. Each step is a short card beside what it describes: the test, its results, the lessons, the library, a book, the games, stats, settings and more. The tour shows your account and the leaderboards too. Next and Back move from page to page. Leave it at any step, or press Esc, and Take the tour picks up where you stopped.', 'live', '["help"]', NULL, NULL, 'release-120', 0, NULL, NULL, '2026-11-22T12:00:00.000Z', '2026-11-22T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-120' AND title = 'A tour of the site');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-22T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-120' AND title = 'A tour of the site' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Many more achievements', 'More achievements, {{ achievementCatalog.nov22 | num }} of them, for {{ achievementCatalog.count | num }} in all: each game and its modes, More modes, dictation, languages and layouts, each stage of the course, and endurance runs. Achievements for the days, weeks, and hours you practice, and for coming back after time away. Achievements for speed at full accuracy, consistency, personal bests, the library, collections, and pins. Achievements for ranked runs, duels, and races, and for the drill of the words everyone misses. Every group of achievements holds two or more, and each game has a group of its own. Stats shows {{ achievementCatalog.groups }} groups. What your profile already holds counts. A poem typed last month, a game round won, or a hundred days of practice is earned at your next run or round. No two achievements share a name.', 'live', '["stats","games"]', NULL, NULL, 'release-124', 0, NULL, NULL, '2026-11-22T12:00:00.000Z', '2026-11-22T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-124' AND title = 'Many more achievements');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-22T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-124' AND title = 'Many more achievements' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Every menu link two presses away', 'Every link in a menu is two presses from the bar again: the tab, then the link. On a phone, a section''s page lists all of its links, one to a row, under their groups'' titles, as Settings does. Library''s first group is now called Browse. Play holds every game, and All games. Compete is back, after Play, with open duels, the leaderboards, ranked runs, the rating, and this week''s events. Groups, teams, classes, and families moved to Learn. On a phone, the bar holds Practice, Learn, Library, Play, and Compete, and Play; the menu at the top right holds what was under You, and Settings has a button beside it. On a computer, a section''s button in the header shows all of its groups side by side again, and Settings has a button beside You. An old address of a menu''s group, such as one saved as a bookmark, opens its section''s page at that group. Take the tour is a button on the home page, under the daily goal. Its x puts it away for good. Site totals is in the footer of every page. On a phone, a dot on the menu button says something new is in your inbox.', 'live', '["help"]', NULL, NULL, 'release-125', 0, NULL, NULL, '2026-11-22T12:00:00.000Z', '2026-11-22T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-125' AND title = 'Every menu link two presses away');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-22T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-125' AND title = 'Every menu link two presses away' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Site totals by period', 'Site totals can show a day, a week, a month, a year or all time, or the dates you choose in From and To. Every chart on the page follows the choice. The runs chart has a bar a day for up to a month, a bar a week for up to a year, and a bar a month beyond. No figure from fewer than 10 runs is shown, whatever the dates.', 'live', '["stats"]', NULL, NULL, 'release-129', 0, NULL, NULL, '2026-11-22T12:00:00.000Z', '2026-11-22T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-129' AND title = 'Site totals by period');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-22T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-129' AND title = 'Site totals by period' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'problems', 'Steadier pages', 'On a phone, the header and the bottom bar hold still while the typing test loads. Choosing None for the background takes the picture away at once, where it could stay up for a moment. The inbox tells a screen reader it is still loading until every notice is drawn, so it never reads an empty inbox first.', 'live', '["typing-test","look-and-sound","accessibility"]', NULL, NULL, 'fix-cleanup', 0, NULL, NULL, '2026-11-22T12:00:00.000Z', '2026-11-22T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'fix-cleanup' AND title = 'Steadier pages');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-22T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'fix-cleanup' AND title = 'Steadier pages' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Menus with the main places first', 'On a computer, a section''s button in the header opens a panel across the page. The places most people use come first, in large type, and the rest follow in small type, in columns under their groups'' titles. On a computer, resting the mouse on a section''s name in the header opens its panel, and moving away closes it. A click or the keyboard opens it as before. The names are plain words, with no arrows, and the section you are in is in bold. On a phone, each tab of the bar opens a page laid out the same way, short enough to fit one screen on most phones. Start typing and Next lesson are the first of those large places, in place of a button above the list. Play leads with Catch the Word, Star Shooter, Typing Race, Boss Battle, and Skyline Guard. Library leads with Books, Short stories, Poetry, Quotes, Speeches, and Today. Compete leads with Ranked runs, Leaderboards, Weekly leagues, and Open duel, in the header after Play and in the bar.', 'live', '["help"]', NULL, NULL, 'release-131', 0, NULL, NULL, '2026-11-22T12:00:00.000Z', '2026-11-22T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-131' AND title = 'Menus with the main places first');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-22T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-131' AND title = 'Menus with the main places first' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Achievements that match what you did', 'A game''s round lists only the games'' achievements it earned. Achievements about your tests, lessons, and streaks no longer appear on a game''s card. When the site adds achievements that your past practice has already earned, they are added quietly. The next card says how many in one line, with a link to Achievements, instead of listing every one. Where two achievements asked for the same thing, one of them is retired. If you earned it, you keep it, and it still shows in Achievements. Some achievements could never be earned, and now can: Every finger, Drill explorer, and the library''s First chapter, Bound volume, and Full novel. First take asks for a run with no Backspace, as it says; before, any run of 100 characters earned it. Lesson graduate asks for a lesson of the course''s last stage, Polyglot for three languages rather than three word lists, Back on track for a good run after a poor one, Library reader for a paragraph of the library, and Comeback for the days you were away. Curator tells authors apart by their full names, so John Adams and John Quincy Adams are two authors. The month''s goal and the year''s ladders say "type or play", since a game''s round counts toward them. A run is flagged as faster than a person types over 285 wpm, up from 250. A flagged run stays in your history, marked, and counts toward nothing: no achievement, and none of your totals on Stats. The leaderboards accept runs up to 285 wpm, the same limit.', 'live', '["games","profiles","stats"]', NULL, NULL, 'release-133', 0, NULL, NULL, '2026-11-22T12:00:00.000Z', '2026-11-22T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-133' AND title = 'Achievements that match what you did');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-22T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-133' AND title = 'Achievements that match what you did' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'The Field Post, The Wire, and new names', 'A new account gets one welcome dispatch in its Field Post, once. Its P.S. makes you my friend in one press, and then you can send me a duel. The inbox is now the Field Post, and what arrives in it are dispatches. Site totals is now Strength in Numbers. The Field Post and Strength in Numbers each have a short line under the title that says what the page is. Messages, under You, is now Dispatches. What''s new is now The Wire, and its feed has the same name. The roadmap is now Battle Plans, the guide is now the Field Manual, the contact page is now the Dead Drop, and the site map is now Terrain. The Field Manual, the Dead Drop, Terrain, and Dispatches each have a short line under the title that says what the page is. The Dead Drop says who your note reaches, by my handle.', 'live', '["friends","help"]', NULL, NULL, 'release-134', 0, NULL, NULL, '2026-11-22T12:00:00.000Z', '2026-11-22T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-134' AND title = 'The Field Post, The Wire, and new names');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-22T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-134' AND title = 'The Field Post, The Wire, and new names' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Friends with me from the start, and my beret', 'A new account starts out as my friend, so you can send me a duel right away. You can remove me under You → Friends → People, as you can any friend. Accounts made before today become my friends too, once, and each gets a dispatch in its Field Post that says so. An account that had ended a friendship with me, or blocked me, is left alone. I have a picture of my own, a gorilla in a beret, so you can tell it is me. Nobody else can have it. It shows beside my handle, and beside the P.S. of the welcome dispatch. The welcome dispatch says you start out as my friend, and its P.S. keeps Send a duel. People your friends know never suggests someone just because both of you are my friends.', 'live', '["friends"]', NULL, NULL, 'release-135', 0, NULL, NULL, '2026-11-22T12:00:00.000Z', '2026-11-22T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-135' AND title = 'Friends with me from the start, and my beret');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-22T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-135' AND title = 'Friends with me from the start, and my beret' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Real counts, however small', 'Ideas and problems says how many messages asked for a post from the first one. Every count about other typists is now the true one, however small. People like you draws a group of one or two typists, and Strength in Numbers shows a day of one run as 1. A vote shows its result from the first vote, and the weekly hour says how many typed it and your place, however few did. After a run with a ranked run''s setup, the card says how many on the board you were faster than, on a board of any size. The typical typist races from a text''s first run, Words everyone misses counts a word from its first miss, popular passages show from their first count, and the site''s book shows its progress from the first run. After a new personal best, the card says how many others set one that day, from one other typist up, and weekly leagues place even a few typists on one board. The quiet ticker on Strength in Numbers speaks on any day, however few have typed.', 'live', '["stats","compete","help"]', NULL, NULL, 'release-138', 0, NULL, NULL, '2026-11-22T12:00:00.000Z', '2026-11-22T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-138' AND title = 'Real counts, however small');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-22T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-138' AND title = 'Real counts, however small' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'The Assembly, and menus that make sense', 'Ideas and problems is now the Assembly. Suggest an idea, report a problem, and vote onsee what I build next. The Assembly comes first in the footer and sits under You, with a line at the top of The Wire and the Battle Plans. The first results card of the day has one quiet line under its buttons that leads to the Assembly. In the Library''s menu, Poetry sits with the songs and rhymes, and the Dictionary with the word lists and facts. Every menu was looked over so each group holds what its title says. Today sits with the shelves, plays with the long texts, and first and last lines with the short ones. Letter practice and adaptive practice sit under Training in Learn''s menu, and highlights and notes sit with your collections. Without an account, Settings sits under Yours in the menu. Groups, teams, classes, and families sit under You, beside your friends. Compete''s other boards are under More boards.', 'live', '["help","library","profiles"]', NULL, NULL, 'release-139', 0, NULL, NULL, '2026-11-22T12:00:00.000Z', '2026-11-22T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-139' AND title = 'The Assembly, and menus that make sense');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-22T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-139' AND title = 'The Assembly, and menus that make sense' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Ranks, and codenames', 'Every level now has a rank, from Recruit to Legend, each with an insignia of its own. Stats and the You page show yours, large, with the speed where the next rank begins. Your rank follows your level up and down, with the level''s own grace, so one slow run does not take it away. Handles are now called codenames. Your codename is still made for you, and choosing a new one still changes your public page''s address. A rank shows before every codename, as in "Scout BrassKestrel482": on the leaderboards, in friends lists, in the Field Post, in duels and on public pages. Its patch sits at the lower left of the picture. A run you share with your name carries your rank, and its card shows it.', 'live', '["profiles","stats","compete","friends"]', NULL, NULL, 'release-141', 0, NULL, NULL, '2026-11-23T12:00:00.000Z', '2026-11-23T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-141' AND title = 'Ranks, and codenames');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-23T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-141' AND title = 'Ranks, and codenames' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Characters', 'Your picture can now be another ape: a female gorilla, plain or with a tuft, an orangutan, with or without cheek pads, or a chimpanzee. Choose one under Character on Your picture. Each wears every face and bandana, and the gorilla is still the first choice. The orangutans keep their orange hair in the light and the dark theme, as a bandana keeps its color. A colored bandana gets a dark edge on it, so it still stands out. A run you share carries the character you chose, and its card draws it. Your friends, your public page and the leaderboards show the character you chose, with your rank''s patch where it always sits.', 'live', '["profiles","sharing"]', NULL, NULL, 'release-142', 0, NULL, NULL, '2026-11-23T12:00:00.000Z', '2026-11-23T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-142' AND title = 'Characters');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-23T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-142' AND title = 'Characters' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Missions and campaigns', 'Missions, under You: one for each day, week, month and year, each a few tasks of which any one completes it, such as "Type for 15 minutes, or type three quotes at 95% accuracy or better." Finish the daily mission on all seven days of a week to complete that week''s campaign. Missions shows its seven marks. When a run completes a mission, one line on its results card says so. Your daily goal stays just as it was. Missions sit beside it and count the same runs. Each Monday your Field Post has a field report on the week before: the time you typed, your best run, your rank, one key to work on, and your missions. Field reports, under What can reach you, turns it off.', 'live', '["profiles","stats"]', NULL, NULL, 'release-144', 0, NULL, NULL, '2026-11-23T12:00:00.000Z', '2026-11-23T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-144' AND title = 'Missions and campaigns');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-23T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-144' AND title = 'Missions and campaigns' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'A calmer home page', 'The home page is the typing test alone again. The three large cards under it are gone, and the daily goal and Take the tour sit under the text as before. On a phone the footer''s links get smaller type, so they all fit on one line. Your own rank is the same everywhere you see your codename. It follows the level on You.', 'live', '["typing-test","profiles"]', NULL, NULL, 'release-145', 0, NULL, NULL, '2026-11-23T12:00:00.000Z', '2026-11-23T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-145' AND title = 'A calmer home page');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-23T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-145' AND title = 'A calmer home page' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'A rival for everyone', 'Find me a rival is on unless you turn it off, under Compete, Your rival. You are paired at once with someone else who has it on, as near your speed as I can find. If nobody is free, I look again every hour, not once a week. When nobody else can be paired with you, I stand in as your rival myself until someone else turns up. Where I cannot stand in, a sparring rival does. It is not a person: it types near your own speed, worked out on your device.', 'live', '["compete"]', NULL, NULL, 'release-148', 0, NULL, NULL, '2026-11-23T12:00:00.000Z', '2026-11-23T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-148' AND title = 'A rival for everyone');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-23T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-148' AND title = 'A rival for everyone' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Runs post themselves', 'A run that can go on a leaderboard now posts itself when it ends: a ranked run, and a test on the main page with a ranked board''s exact settings. There is no Submit to press. The card says where the run went, such as "Posted to the 30-second board: 12th this week," or why it was not posted. Your first ranked run can go on a board. A new account no longer waits a day, and nobody has to type for 90 minutes first. With no connection, a run waits and posts when the connection returns, while the page is open. A run is never posted twice.', 'live', '["compete","typing-test"]', NULL, NULL, 'release-149', 0, NULL, NULL, '2026-11-23T12:00:00.000Z', '2026-11-23T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-149' AND title = 'Runs post themselves');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-23T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-149' AND title = 'Runs post themselves' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Your picture, front and center', 'Your picture is in the header. Press it to open You. On a phone it sits beside Menu, except on the typing test''s own page, where the test''s controls need the room. Everyone has a picture from the first visit: the gorilla''s head, in a bandana color picked for your profile. Choose another on Your picture, or choose No picture. After your first run on a device, the results card asks once if you want to make the picture yours. Your picture stands beside New personal best on the results card, and beside Your stats. On a phone, Settings is on You and in the menu, where the gear was. Your friends see the picture you start with, as they see one you choose.', 'live', '["profiles"]', NULL, NULL, 'release-151', 0, NULL, NULL, '2026-11-23T12:00:00.000Z', '2026-11-23T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-151' AND title = 'Your picture, front and center');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-23T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-151' AND title = 'Your picture, front and center' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Everything starts on', 'Features and notifications start on, and you turn off what you do not want. A setting you changed yourself stays as you left it. Summary in words, at the top of Stats, starts on. Settings, under After a run, turns it off. Your public page starts on when you sign in, with every part of it shown. Turn it off, or any part, on Your public page. It stays off on every device until you turn it back on. Show my rating, Share with friends, People your friends know, the weekly leagues and the group league all start on. Each one turns off where it lives, and the privacy page lists every switch. Every kind of dispatch reaches your Field Post until you turn it off under What can reach you, and every kind of notification starts on once your browser allows them. Get these on this device, at the top of the Field Post, now shows until you turn notifications on or press Not now, even before anything has arrived. Count passages, in Settings under Privacy, starts on.', 'live', '["settings","stats","profiles"]', NULL, NULL, 'release-152', 0, NULL, NULL, '2026-11-23T12:00:00.000Z', '2026-11-23T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-152' AND title = 'Everything starts on');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-23T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-152' AND title = 'Everything starts on' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'GuerillaCoin and the Supply Depot', 'Missions and campaigns earn GuerillaCoin: 10 for a daily mission, 50 for a weekly, 200 for a monthly, 1,000 for the year''s, and 100 for a campaign. Coins are earned, never bought, and no coin is ever sold for money. Now and then after a good run, a supply drop on the results card holds 5 to 25 coins, at most once a day. With reduced motion the crate is shown open. The Supply Depot, in Play, sells gear for your picture: frames, bandanas, a field cap, face paint, dog tags, scarves, pack straps, beards, mustaches, scars and tattoos. Holiday gear is sold only in its season. The Cache holds what you own. Wear up to four pieces of gear at once, plus a frame and a bandana, on any character, and save outfits as kits. Your picture shows what it wears in the header, on You and on Your picture. Signed in, your coins and your gear reach your other devices with your profile.', 'live', '["profiles","typing-test"]', NULL, NULL, 'release-153', 0, NULL, NULL, '2026-11-23T12:00:00.000Z', '2026-11-23T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-153' AND title = 'GuerillaCoin and the Supply Depot');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-23T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-153' AND title = 'GuerillaCoin and the Supply Depot' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Your typing, work by work', 'A book''s page shows Your typing once you have typed in it: your average and best speed, your accuracy, the time you typed it, your runs, how much of it is typed, and your speed in each chapter. Stories, speeches, plays, poems, fables and idioms show it on their pages too. Stats has a By work report: every book, story, article, poem, song, quote and other text you typed, with your speed, accuracy and time. Sort it, or narrow it to one kind. Each work keeps its totals after your oldest runs are gone, and your runs from before count toward them. The totals for each work sync with the rest of your profile, and add up across your devices.', 'live', '["stats","library"]', NULL, NULL, 'release-154', 0, NULL, NULL, '2026-11-23T12:00:00.000Z', '2026-11-23T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-154' AND title = 'Your typing, work by work');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-23T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-154' AND title = 'Your typing, work by work' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Compete, made simpler', 'Leaderboards opens on your best place this week, in large type, with its board named under it and a button to open it. On a board, your own place comes first, above the list, with your picture, your place and your speed. Signed in, Ranked runs opens on today''s text, the same for everyone, with when it resets and your best on it today. Your rating, your league, your gain on Most improved, the weekly hour''s clock and your rival each come first, in a large card, with the rest in plain rows under it. The boards on Leaderboards are quiet rows on the page, without a gray panel behind them.', 'live', '["compete","look-and-sound"]', NULL, NULL, 'release-157', 0, NULL, NULL, '2026-11-23T12:00:00.000Z', '2026-11-23T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-157' AND title = 'Compete, made simpler');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-23T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-157' AND title = 'Compete, made simpler' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Fireworks for first place', 'Take first place on a board, and fireworks go off over your results. They follow the same switch in Settings as the fireworks for a new best. The card after a ranked run says Next run, so its first button stays on one line beside Share. The lines over the card after a ranked run, a duel or a race sit on the card''s center line, the friend and score lines included. After a round of a best of three, the score shows once, not twice.', 'live', '["compete","typing-test"]', NULL, NULL, 'release-158', 0, NULL, NULL, '2026-11-23T12:00:00.000Z', '2026-11-23T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-158' AND title = 'Fireworks for first place');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-23T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-158' AND title = 'Fireworks for first place' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'The Library''s lists and pieces, made simpler', 'Every list in the Library opens on its name in large type, with a way back and one line on what is in it. Short stories, plays and parables open on a row of covers or pictures to scroll through, with See all. Speeches, poetry, songs and rhymes open on one well-known piece to start with, with Start typing and Read side by side. A poem''s and a fable''s page sets its title large. On a poem''s, an idiom''s and a fable''s page, Start typing and Read are two buttons of one width, with your typing straight under them. A story''s, a speech''s and a play''s page names its kind over the title. Today, Shelves, a shelf, Wikipedia, word lists, facts, tongue twisters, self-talk, and first and last lines have the same large title. This season''s book has Type chapter and Read side by side, under the progress.', 'live', '["library","look-and-sound"]', NULL, NULL, 'release-159', 0, NULL, NULL, '2026-11-23T12:00:00.000Z', '2026-11-23T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-159' AND title = 'The Library''s lists and pieces, made simpler');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-23T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-159' AND title = 'The Library''s lists and pieces, made simpler' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'You and your groups, made simpler', 'You opens on your picture, large, with your rank''s patch, then your codename and your rank, and two large numbers: your average speed of the last 30 days and your streak. The Cache picks which gear to show from one plain list, Show, in place of a row of buttons. Highlights and notes has the same large title as the other pages. Each group opens on its name in large type and a line that counts its people, then two equal buttons, Start a race or Group race and Reading together, then the members and the time each typed this week, most first. A friend request on Friends shows the person on one line and Decline and Accept under it, as two equal buttons. A public profile shows the picture large, then best speed and streak as two large numbers, with achievements and XP as rows under them. A badge is a plain word. A class, a family, joining one, a group race and reading together have the same large title as the other pages. Bracket and Relay on Groups now end in a chevron, as every row that opens a page does.', 'live', '["profiles","friends","look-and-sound"]', NULL, NULL, 'release-161', 0, NULL, NULL, '2026-11-23T12:00:00.000Z', '2026-11-23T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-161' AND title = 'You and your groups, made simpler');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-23T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-161' AND title = 'You and your groups, made simpler' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'A quiet screen while you type', 'While you type, everything but the text fades: the header, the mode bar, the buttons of the run, the key hints and the footer. The time or the words left stay, at half strength. Move the mouse, press Tab, pause or end the run, and everything comes back. On a phone the header goes faint, and its buttons still work. With less motion asked for, Back to top, the reader and a day on Stats jump at once instead of gliding. The Field Post is a plain mail list: who a dispatch is from, its subject and the time, with unread ones in bold. Press one to open it and answer it.', 'live', '["typing-test","look-and-sound","accessibility"]', NULL, NULL, 'release-163', 0, NULL, NULL, '2026-11-23T12:00:00.000Z', '2026-11-23T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-163' AND title = 'A quiet screen while you type');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-23T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-163' AND title = 'A quiet screen while you type' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Quote runs post themselves', 'A run of a quote with a leaderboard of its own now posts itself to that board when it ends. There is no Submit to press. A line under the card''s buttons says where the run went, such as "Posted to the quote''s board: 3rd of all time," or why it was not posted. Take first place on a quote''s board, and fireworks go off over your results, as they do on the other boards.', 'live', '["compete","typing-test"]', NULL, NULL, 'release-164', 0, NULL, NULL, '2026-11-24T12:00:00.000Z', '2026-11-24T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-164' AND title = 'Quote runs post themselves');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-24T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-164' AND title = 'Quote runs post themselves' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'A switch for posting to the boards', 'Post my runs to the boards, on Account and under More on the leaderboards page. It starts on. Turn it off and none of your runs goes on a board, from any of your devices. With it off, a ranked run still works, and its results say in one line that it was not posted, with a link to the switch. A quote run says the same. The privacy page and the guide now say that the boards have a switch of their own, like everything else others can see.', 'live', '["compete","settings"]', NULL, NULL, 'release-165', 0, NULL, NULL, '2026-11-24T12:00:00.000Z', '2026-11-24T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-165' AND title = 'A switch for posting to the boards');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-24T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-165' AND title = 'A switch for posting to the boards' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'The same large title on every page', 'Each page of Settings names its group in large type under the way back, as the list of groups names Settings. In Settings, Result tags are a list, with a check beside each tag the results card offers. Press a tag to offer it or take it off. Lessons, Drills, Challenges, More modes, Your texts, Dictation, Endurance, a long run, Games, and each game''s first screen have the same large title as the rest of the site. Leaderboards, Ranked runs, Rating, Weekly leagues, Most improved, Weekly hour, and an open duel have it too.', 'live', '["settings","lessons","games"]', NULL, NULL, 'release-168', 0, NULL, NULL, '2026-11-24T12:00:00.000Z', '2026-11-24T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-168' AND title = 'The same large title on every page');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-24T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-168' AND title = 'The same large title on every page' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Game boards', 'Every game has a leaderboard for each of its modes, this week and of all time, and Ciphers'' Daily today and of all time. Game boards is under Compete, and the leaderboards page has a Games group. Signed in, a round posts itself to its board when it ends, and one line on the end card says where it went, why it was not posted, or that posting is off. First place sets off the fireworks. Ciphers and Typing Golf rounds are played again by the server from their keys, so their scores on the boards are its own. The other games'' scores are checked against what their keys could earn. The games page shows your place on each game''s boards this week.', 'live', '["games","compete"]', NULL, NULL, 'release-169', 0, NULL, NULL, '2026-11-24T12:00:00.000Z', '2026-11-24T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-169' AND title = 'Game boards');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-24T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-169' AND title = 'Game boards' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'The Trading Post', 'The Trading Post, in Play beside the Supply Depot and the Cache, is where you trade gear with other people: an item for another item, or an item for GuerillaCoin. Coins are earned, never bought, and nothing there is ever sold for money. List up to 5 items at once, each with what you want for it. Everyone sees a listing, with its grade and your codename and rank, unless you choose friends only. Take a listing as it is, or offer something else. The trader takes your offer, counters it once, or declines. There is no chat, and both sides confirm before anything changes hands. A trade swaps the items and coins at once, all together or not at all. Your Field Post tells you of an offer, a counter and a finished trade. The first time you open the Trading Post, the gear and coins your browser counted come with you. From then on your account keeps them and checks every purchase and trade, so nothing can be copied. Gear you just received can be traded a day after it arrives, and my beret is never traded.', 'live', '["profiles","friends"]', NULL, NULL, 'release-170', 0, NULL, NULL, '2026-11-24T12:00:00.000Z', '2026-11-24T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-170' AND title = 'The Trading Post');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-24T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-170' AND title = 'The Trading Post' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'A switch for the Trading Post', 'The Field Post has a Trading Post switch under What can reach you. It starts on. Turned off, offers, counters and finished trades still happen, and the Trading Post shows them; they just stop reaching your Field Post and your devices.', 'live', '["profiles","friends"]', NULL, NULL, 'release-171', 0, NULL, NULL, '2026-11-24T12:00:00.000Z', '2026-11-24T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-171' AND title = 'A switch for the Trading Post');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-24T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-171' AND title = 'A switch for the Trading Post' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Clear corners in Zen, honest accuracy, and a new footer line', 'The line at the foot of every page says what GuerillaType is: a free maximalist typing website. In Zen reading on a phone, the text no longer runs under the sound and close buttons. It starts below them and scrolls out of sight before it reaches them. Accuracy on the results card rounds down, never up, so 94.6% shows as 94%. A run under 95% no longer shows 95% beside the line that says it was under. On a ranked run''s results, the board''s name and the daily run''s picture sit centered, in line with the rest of the card. Choosing 100% for the timer and live numbers keeps them at full strength while you type. On the first page of the leaderboards, each leader''s speed sits on its own line under their codename, with the run''s accuracy and time beside it, all on one line. A GuerillaCoin purchase or a trade made on one device now shows at once in the Supply Depot and the Cache on another, with the right count of coins.', 'live', '["library","profiles"]', NULL, NULL, 'release-172', 0, NULL, NULL, '2026-11-24T12:00:00.000Z', '2026-11-24T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-172' AND title = 'Clear corners in Zen, honest accuracy, and a new footer line');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-24T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-172' AND title = 'Clear corners in Zen, honest accuracy, and a new footer line' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Country flags', 'The Supply Depot sells the flag of every country and territory in the ISO 3166-1 list, Standard grade, at 50 GuerillaCoin each. Press Country flags in the Depot and type a name to find one. A country flag flies on your picture in place of a camp flag. A flag says nothing about where you live: anyone may fly any flag, and none is shown unless you put it on. While you wear a country flag, a small flag shows beside your codename wherever it is shown. Turn off Show my flag beside my codename, in the Cache, to show none. Country flags trade at the Trading Post like any other Standard gear.', 'live', '["profiles"]', NULL, NULL, 'release-173', 0, NULL, NULL, '2026-11-24T12:00:00.000Z', '2026-11-24T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-173' AND title = 'Country flags');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-24T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-173' AND title = 'Country flags' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Camps', 'The small circles of friends under You, Together, are camps now, at /camps/. Every race, book, league, bracket, relay and boss they had comes with them, and the old addresses still open them. Each camp has a banner, its bandana in the camp''s color. I pick a color to start, and the person who made the camp can choose another under Banner. This week, on each camp, shows the camp''s time typed, its runs and its best run since Monday, added up from its members. No one is named or ranked. Members are listed by codename, each with their own time this week, rather than most time first. Count me in camp totals, at the foot of Camps, is on until you turn it off. Off, nothing of your week is kept for your camps.', 'live', '["friends","compete"]', NULL, NULL, 'release-176', 0, NULL, NULL, '2026-11-24T12:00:00.000Z', '2026-11-24T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-176' AND title = 'Camps');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-24T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-176' AND title = 'Camps' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Quizzes and Word chain', 'Four new modes on More modes, each on a page of its own: Capitals, Element symbols, Spelling bee and Word chain. Capitals shows a country, and you type its capital, or a capital, and you type its country. Common spellings count, and where a country has two capitals, both count. Element symbols shows Fe, and you type iron, or the other way around. The American spellings count, and so do the IUPAC ones, such as aluminium. Spelling bee says a word in a voice on your device, and you type it: common words, harder or the hardest. Say it again says it once more, and a browser with no English voice says so. A quiz is 10 or 20 questions, or 1 or 2 minutes. Its results show the answers right, the time and the accuracy, with each answer you missed, and each keeps a best for each choice. Word chain draws a letter, and each word you type starts with the last letter of the word before. Any word in the dictionary counts, once a chain, and a word that does not count says why. Your longest chain is your best. A screen reader is told each prompt in words, a symbol letter by letter, and how each answer went. Word chain has a board for the longest chain, this week and of all time. Signed in, a chain posts itself when it ends, and first place sets off the fireworks.', 'live', '["typing-test","games","accessibility"]', NULL, NULL, 'release-177', 0, NULL, NULL, '2026-11-24T12:00:00.000Z', '2026-11-24T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-177' AND title = 'Quizzes and Word chain');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-24T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-177' AND title = 'Quizzes and Word chain' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Endless runs', 'Endless runs, on the More modes page: type pi, e, the golden ratio or the square root of 2 for as long as you can keep it right, with the digits shown ahead or from memory. Count up, in Roman numerals, in binary or in hexadecimal, or type the primes, the powers of two or the Fibonacci numbers, with no end. Sprints with a finish: the alphabet forward and backward, the phonetic alphabet from Alfa to Zulu and back, the rows of your own keyboard, the pangram, the periodic table, and Countries A to Z. A wrong key stops you until you put it right, and Sudden death ends the run on the first. End or Esc ends a run whenever you like. Each run keeps your best, and a faint ghost of it races you as you type. You can turn the ghost off. On March 14, Pi Day, a line on the home page links to a pi run. Every endless run and its sudden death has a leaderboard, this week and of all time, and Pi Day has one of its own each year. A run you type signed in posts itself, and the server counts it again from your keys.', 'live', '["typing-test","compete"]', NULL, NULL, 'release-178', 0, NULL, NULL, '2026-11-24T12:00:00.000Z', '2026-11-24T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-178' AND title = 'Endless runs');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-24T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-178' AND title = 'Endless runs' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Every mode, one list', 'More modes is one list in seven groups: Words and sayings, Numbers, Quizzes, Endless runs, Counting, Sprints, and Games of words. Each group opens with a press, and each row has an icon, a name, and one line about the mode. A row opens its mode in the typing test at once. The choices for Morse code and mental math are beside the test, not on the list. Rows for an endless run, counting, or a sprint show your best on this device. The Practice menu names the modes in four new groups: Endless runs, Numbers, Quizzes, and Words and sayings. Each link opens its mode in the typing test. More modes is called Every mode in the Practice menu. Endless boards has a place in the Compete menu, beside Game boards.', 'live', '["typing-test","compete"]', NULL, NULL, 'release-185', 0, NULL, NULL, '2026-11-28T12:00:00.000Z', '2026-11-28T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-185' AND title = 'Every mode, one list');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-28T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-185' AND title = 'Every mode, one list' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'The results card on a small phone', 'On a small phone, the results card fits the screen, with More about this run in view, even after a repeated quote. Strength in Numbers shows a chart only when it has something to show. A day''s shares and spread come the next day, so on Day those charts are not shown. Signed in, the site keeps the dates of the days you used it, for 400 days, so I can count how many people come back. The privacy page says so, and the dates go when you delete your account.', 'live', '["typing-test"]', NULL, NULL, 'release-186', 0, NULL, NULL, '2026-11-28T12:00:00.000Z', '2026-11-28T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-186' AND title = 'The results card on a small phone');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-28T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-186' AND title = 'The results card on a small phone' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Small answers, kept', 'Accounts made before April 1, 2027 get the Early adopter badge. The home page shows how many people are online at any size, even one. A link to letters practice carries the mode, so whoever opens it starts letters practice. Share this test works from letters practice too. The sample on Your texts is shown on your first visit without being saved. It is saved when you keep it or start typing it. Each link in the header''s menus is a taller row, easier to press.', 'live', '["typing-test","your-texts","sharing","profiles"]', NULL, NULL, 'release-191', 0, NULL, NULL, '2026-11-28T12:00:00.000Z', '2026-11-28T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-191' AND title = 'Small answers, kept');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-28T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-191' AND title = 'Small answers, kept' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Try on gear, and sell it back', 'The Supply Depot opens on your character, large, wearing what you wear, with your GuerillaCoin under it. Each kind of gear has its own section, closed to start. Open one for a row of items, and See all for the whole grid and what is not on sale today. Press an item to try it on your character before you buy it. Not now puts your picture back as it was, and Buy in the same sheet buys it at once. Sell back an item you own for half of what you paid, rounded down. It leaves your cache and your picture, and buying it again costs the full price. In your cache, More on an item shows when you got it and what it cost, with Wear and Sell back. Once the Trading Post keeps your coins, it makes each sale back too. An item you listed or offered, or got in a trade less than a day ago, waits until it is free. The Flags section starts with Find a flag, to find any country flag by name. The Supply Depot loads the drawings of a section only when you open it, so it opens faster.', 'live', '["profiles"]', NULL, NULL, 'release-196', 0, NULL, NULL, '2026-11-29T12:00:00.000Z', '2026-11-29T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-196' AND title = 'Try on gear, and sell it back');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-29T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-196' AND title = 'Try on gear, and sell it back' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Your quarters', 'Your quarters, in You beside the Supply Depot: a place of your own that grows in five steps, from a tent after your first run to field headquarters. Each step after the tent takes GuerillaCoin and practice together, such as 250 coins and Ten days of practice for the hut. A missed day never takes a step away. Your achievements stand on the trophy shelf, your picture hangs on the wall from the hut up, and the desk lamp is lit on a day you typed. The Supply Depot sells things for your quarters, from a bamboo shelf to a ship''s wheel, and you choose where each one stands in the room. Signed in, your quarters reach your other devices with your profile.', 'live', '["profiles"]', NULL, NULL, 'release-197', 0, NULL, NULL, '2026-11-29T12:00:00.000Z', '2026-11-29T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-197' AND title = 'Your quarters');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-29T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-197' AND title = 'Your quarters' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Your quarters on your page', 'Your public page shows your quarters under your figures, with the first three trophies of the shelf and the book you are reading. Show my quarters, on Your public page, starts on and hides your quarters when you turn it off. While the Trading Post keeps your coins, you can build steps and buy things, kinds, and styles for your quarters.', 'live', '["profiles"]', NULL, NULL, 'release-199', 0, NULL, NULL, '2026-11-29T12:00:00.000Z', '2026-11-29T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-199' AND title = 'Your quarters on your page');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-29T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-199' AND title = 'Your quarters on your page' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Your picture opens your menu', 'Your picture, at the top right of every page, opens your menu. It holds search, Settings and Sound, then Yours, People and Gear, and Everything in You. On a phone it rises from the bottom of the screen. Settings in the menu opens a small window with Theme (Light, Dark or System), Keyboard layout, Word list, Typing font and Live speed, and All settings at its foot. Sound in the menu opens a small window that turns every sound on or off and sets the key sound, the background sound, and their volumes. Search is the field at the top of the menu. Press / on any page to open it, ready to type. The header holds only your picture at the right, and the test bar no longer has a sound button. The menu works from the keyboard. Esc closes it, and you are back on your picture. The menu starts with who you are: your picture, codename, rank, flag, level, and coins.', 'live', '["profiles","settings","look-and-sound","accessibility"]', NULL, NULL, 'release-200', 0, NULL, NULL, '2026-11-29T12:00:00.000Z', '2026-11-29T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-200' AND title = 'Your picture opens your menu');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-29T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-200' AND title = 'Your picture opens your menu' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Friends, Discover and open duels', 'Friends opens on your friends, each with a picture, a rank, what they did lately and a Duel button. Activity and Requests are a tap away, and Requests shows only when someone waits. Discover suggests people to add, with the reason for each: friends in common, a duel or race you shared, a camp, a speed near yours, or a book you are both reading. Add friend sends a request, and nobody becomes a friend unless they say yes. Show me in Discover is a switch on Discover and in Settings, under Privacy. It starts on. The open duels page lists the duels anyone can take, newest first, with the speed to beat. Show all, ones near your speed, or your friends'' duels, and make your own with one press. List my open duels, in Settings under Privacy, takes your duels off the list, and each duel''s page can take just that one off. Its link still works.', 'live', '["friends","compete"]', NULL, NULL, 'release-203', 0, NULL, NULL, '2026-11-29T12:00:00.000Z', '2026-11-29T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-203' AND title = 'Friends, Discover and open duels');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-29T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-203' AND title = 'Friends, Discover and open duels' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Your menu, full screen on a phone', 'On a phone, your menu fills the screen, and what does not fit scrolls under Close. The picture at the top of your menu opens Your picture. Your codename at the top of your menu shows in full, on a second line when it is long, where it could be cut off.', 'live', '["profiles"]', NULL, NULL, 'release-205', 0, NULL, NULL, '2026-11-29T12:00:00.000Z', '2026-11-29T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-205' AND title = 'Your menu, full screen on a phone');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-29T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-205' AND title = 'Your menu, full screen on a phone' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
INSERT INTO board_posts (board, title, summary, status, labels, response, response_at, changelog, from_sender, message_id, user_id, created_at, updated_at)
  SELECT 'ideas', 'Coins for achievements', 'Every achievement earns 10 GuerillaCoin, once. Achievements you already have pay today. More weekly and monthly missions, from the week of November 30. They pay what every weekly and monthly mission pays. Some of them ask for ranked runs, duels, or races. Signed out, the same mission asks for something anyone can do, for the same coins. A mission is done when all its tasks are done, from this week, this month, and this year on. Coins already earned stay yours. A run counts toward a mission or an achievement when it lasts 15 seconds, types 10 words, or finishes a whole text. Achievements you have stay yours. The Supply Depot and the Field Manual say that achievements earn coins.', 'live', '["profiles","games"]', NULL, NULL, 'release-206', 0, NULL, NULL, '2026-11-29T12:00:00.000Z', '2026-11-29T12:00:00.000Z'
  WHERE NOT EXISTS (SELECT 1 FROM board_posts WHERE changelog = 'release-206' AND title = 'Coins for achievements');
INSERT INTO board_updates (id, post_id, status, body, at)
  SELECT lower(hex(randomblob(6))), id, 'live', NULL, '2026-11-29T12:00:00.000Z' FROM board_posts
  WHERE changelog = 'release-206' AND title = 'Coins for achievements' AND NOT EXISTS (SELECT 1 FROM board_updates u WHERE u.post_id = board_posts.id AND u.status = 'live');
