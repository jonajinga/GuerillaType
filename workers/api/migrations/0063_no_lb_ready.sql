-- Runs post themselves (23 November 2026; plans/boards.md, "Runs post
-- themselves"). The owner: "Remove the time limit required to post runs
-- to the leaderboard." The 90 minutes before any leaderboard (release 84,
-- 0051) are gone, and with them the one mark kept for each account that
-- had typed them. Nothing reads the table any more, so it goes, and no
-- account keeps a mark the privacy page no longer mentions.
--
-- Apply it AFTER the Worker without the 90 minutes is deployed: the
-- Worker before it reads this table on every ticket.
DROP TABLE IF EXISTS lb_ready;
