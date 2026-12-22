# Hand deploys, archived

Archived on December 1, 2026: the account service deploys and migrates on its own on every push, so these steps by hand are no longer needed.

Moved here verbatim from TODO.md. A heading that begins "From" names the section of TODO.md a step came from, where the rest of that section, still live, stays.

## 0000. For the owner, by hand: a rival for everyone (23 November 2026)

Your words of November 23, 2026: "it should pair them with someone no matter what", and "Even if it's just me they pair with as a fallback." And, the same day: "turn on all notifications and all features as default and then let people turn them off as they wish." Built on `task/rival-always` (plans/boards.md, "A rival for everyone"). Find me a rival is now on for every account, those that exist included, unless it is turned off. Turning it on, or opening the Rival page or Compete without a rival, pairs at once, every hourly sweep pairs whoever is waiting, nearest speed first and then anyone, and when nobody else can be paired, your account stands in as their rival, even with your own switch off. Your Rival page says how many people you stand in for. The site takes the page and its words on the push; the pairing comes with the account service's deploy. In `workers/api`, in this order:
1. `npx wrangler d1 migrations apply guerillatype --remote` applies `0062_rival_for_everyone`, which only adds two tables: `rival_standins` (one row for each person you stand in for) and `rival_optouts` (one row for each account that turned Find me a rival off). The Worker also makes both itself if this step is skipped, so the order is not critical, but run it first.
2. `npx wrangler deploy`. Within the hour, the first sweep pairs every account with each other, nearest speed first; you are everyone's friend, so you stand in only for whoever is left over, and an odd one out among the others gets you as their stand-in. Until the deploy, the page's new words show beside the old weekly pairing, and the sparring rival stands in on the page.
3. It needs the `OWNER_ACCOUNT` secret to name your account, as it already does for the desk and the friendships. Without it nobody stands in, and people with nobody to pair see the sparring rival instead.

## 0000. For the owner, by hand: runs post themselves (23 November 2026)

Your decision of November 23, 2026: "Remove the time limit required to post runs to the leaderboard. Any qualifying run should be automatically posted." Built on `task/auto-post` (plans/boards.md, "Runs post themselves"). Nothing by hand: the account service deploys itself from main (seen 23 November 2026: each push to main is followed by a deploy under the owner's account and its migrations applied). The old table `lb_ready` stays, unread; dropping it in a migration could run before the new Worker is live, while the old one still reads it.

## From 0000. For the owner: everything on by default (23 November 2026)

Your decision of November 23, 2026: "turn on all notifications and all features as default and then let people turn them off as they wish", and, asked about "Nothing is public by default", "Turn those on too". Built on `task/defaults-on`; the inventory, every old and new default and where each is kept is `notes/defaults.md`. Nothing to run by hand: the push deploys the site and the account service, and applies migration `0063_everything_on` (two new tables, `opt_outs` and `prefs_written`, additive; the Worker also makes them on first use, so the old Worker is unaffected if the migration lands first). Until the new Worker is live, no browser publishes a page by itself: it waits for a service that can keep a turn-off.

## 0000. For the owner, by hand: characters (23 November 2026)

Decided in your absence under your word of November 22, 2026 (plans/guerrilla-theme.md, "Characters"): the gorilla, the female gorilla (plain and with a tuft), the orangutan (with and without cheek pads, warm orange) and the chimpanzee, each free to choose on Your picture. The mandrill waits. Built on `task/characters` (plans/boards.md, "Characters"). The site takes the characters on the push, in both builds, on the picture page, You, shared runs and their cards. In `workers/api`:
1. `npx wrangler deploy` (no migration). The account service then keeps a picture with a character (`m:head:grin:teal:chimpanzee`) and sends it to friends and on public pages. Until the deploy it refuses one: the account keeps the picture it had, friends and public pages show that one, and the browser tries again on the next page. A gorilla picture is unchanged either way.
2. Done on November 28, 2026: CLAUDE.md now has the orangutan's line under the avatar rule (your answer F2 of November 24).

## 0000. For the owner, by hand: ranks and codenames (22 November 2026)

Your decisions of November 22, 2026 (plans/guerrilla-theme.md, items 1 and 2): twelve ranks over the skill levels, following the current level up and down, "Definitely add their ranks to their handles", and "Rename handles to codenames". Built on `task/ranks` (plans/boards.md, "Ranks and codenames"). The site takes the words, the ranks on Stats and You, and the insignia on the push; the ranks beside other people's codenames come with the account service's deploy. In `workers/api`, in this order:
- Release 145 (the beret over the head you choose): `npx wrangler deploy` in `workers/api`, no migration. Until then your picture is the beret on the mark's own head, as before.
1. `npx wrangler d1 migrations apply guerillatype --remote` applies `0061_rank_level`, which only adds the column `level` to `lb_skill` (a Skill track's level kept with the level's grace). Run it before the deploy: the Worker adds the column itself when it is missing, and the migration would then stop on a column that is already there (if that happens, mark 0061 applied and go on).
2. `npx wrangler deploy`. From then on every answer that names someone carries their rank beside the codename, from the Skill they have on the boards or else the level their public page shows; without either, the codename shows alone. Until the deploy, pages show codenames without ranks, as before.

## From 0000. For the owner, by hand: everyone starts as your friend (22 November 2026)

1. `npx wrangler d1 migrations apply guerillatype --remote` applies 0060, which only adds the table `owner_friend_done` (one row: that the accounts made before were made your friends, when, and how many). The Worker also makes the table itself if this step is skipped, so the order is not critical, but run it first.
2. `npx wrangler deploy`. From then on every new account is your friend as it is made. Within the hour, the first sweep makes every account that already exists your friend, once, and puts one dispatch in each one's Field Post that says so; it never runs again. Accounts with a follow one way only (one of you ended a friendship, or a request of yours to them still stands) and accounts either of you blocked are left alone. You are sent nothing for any of it, and no device is sent a notification.
3. It needs the `OWNER_ACCOUNT` secret to name your account, as it already does for the desk. If the secret is unset at the sweep, nothing happens and nothing is recorded, and the next hour tries again.
5. Your picture, the gorilla in a beret, comes with the same deploy: the account service shows it for your account wherever it shows your picture, and your own pages draw it after your next sign-in check (sign out and in if it does not show). Nobody else can choose it. One line is yours to add to CLAUDE.md, under the avatar rule: "The owner's own picture, the beret, keeps its red and gold too, and belongs to the owner's account alone: nobody else can choose it or send it (owner, 22 November 2026, plans/boards.md)."

## From 0000. For the owner, by hand: real counts (22 November 2026)

The owner ended the rule that hid a figure from fewer than 10 people, runs or votes (November 22, 2026; plans/boards.md, "Real counts"). The site takes it on the push; the account service's answers change only with its deploy. In `workers/api`: `npx wrangler deploy` (no migration). Until then the old service still sends null under 10, and the pages read it as before ("Too few", no result). After the deploy, People like you and the three lists on Strength in Numbers change at the next first sweep of a UTC day, since that answer is worked out once a day.

## From 0000. For the owner, by hand: everything from the night of 21 to 22 November 2026 (read this first)

One deploy of the account service carries all of it. In `workers/api`:
1. `npx wrangler d1 migrations apply guerillatype --remote` applies 0054 to 0056 (releases 92, 96 and 97), 0058 (release 112) and 0059 (release 126, the desk's Planner). All five only add tables. 0057 was never used: the news line (release 108) needed no service.
2. `npx wrangler deploy`. Until then: no Stats on the desk (release 109); no Planner on the desk (release 126: a draft post a day for the community, December 1, 2026 to November 30, 2027, under Planner beside Stats); duel and invite links say they are not in use; open duels have no second cursor beyond the maker's speed, no Best of three, no Rematch; link previews show the site's default card; board follows and the Starred boards reset switch wait.

## 0000. For the owner, by hand: open duels, part two, and link previews (21 November 2026)

Two releases on `task/duels2`: open duels, part two (the maker's run as a second cursor, Rematch, Best of three) and the link previews of /d/ and /f/ links. The pages fall back quietly until the account service has them.

1. In `workers/api`: `npx wrangler d1 migrations apply guerillatype --remote` (0058: the open duel maker's keystroke log, and a best of three's series and rounds; all new tables, and the Worker also makes them on first use. 0057 is reserved for another branch).
2. In `workers/api`: `npx wrangler deploy`. Until then: no second cursor beyond the maker's speed, no Best of three switch, Rematch says it is not ready, and link previews show the site's default.

## From 0000. For the owner, by hand: releases 91 to 99 (21 November 2026; read this first)

1. In `workers/api`: `npx wrangler d1 migrations apply guerillatype --remote` (0054 starred boards, 0055 invites and People your friends know, 0056 open duels; all additive, and the Worker also makes them on first use).
2. In `workers/api`: `npx wrangler deploy`. Until then: no follow counts on the board, no Starred boards reset switch, and invite and duel links say they are not in use.

## From 000. For the owner, by hand (the night of 15 to 16 November 2026; read this first)

1. **Sign wrangler in** on this machine: `npx wrangler login` in `workers/api` (it opens the browser). Then, in `workers/api`:
   - `npx wrangler d1 migrations apply guerillatype --remote`, which applies every migration not yet applied: 0020 (pictures, 41b), 0021 (accounts keep more, 41c), 0022 (group races, 41e), 0023 (messages, 46), 0024 (text speeds, 51), 0025 (word misses, 53), 0026 (suggestions and handicap duels, 57 and 58), 0027 (the board, 47), 0028 (votes and following, 48), 0029 (the board's private sort and estimates, 50), 0030 (Most improved, 54), 0031 (rivals, 60), 0032 (profile facts, 61), 0033 (shared achievements, 62), 0034 (weekly leagues, 55), 0035 (the weekly hour, 63), 0036 (the site's book, 64), 0037 (teams, 65), 0038 (group reading schedules, 66), 0039 (the group league, 67), 0040 (brackets and relays, 68), 0041 (a shared boss, 69), 0043 (votes with fixed answers, 71; 0042 is held for 70), 0044 (the ticker, 72), 0045 (progress links, 73), 0046 (popular passages, 74), 0047 (classes, 75), 0042 (family groups, 70), 0048 (the desk's archive, 77), 0049 (notifications on devices, 78).
   - `npx wrangler deploy`. This also brings the inbox's asks (task/inbox-asks), the group race, messages and the desk, the typical typist, personal bests counted across the site, words everyone misses, suggestions and handicap duels, the board, votes and following on it, Most improved, rivals, the totals from synced profiles, shared achievements, weekly leagues, the weekly hour, the site's book, teams, group reading schedules, the group league, brackets and relays, a shared boss, votes with fixed answers, a quiet ticker, private progress links, popular passages, classes, family groups, the desk designed again, and notifications on people's devices.

## From 000. For the owner, by hand (the night of 15 to 16 November 2026; read this first), item 5

   - In `workers/api`: `npx wrangler d1 migrations apply guerillatype --remote` once more, for 0038 to 0053 (66 to 69, 70's 0042, 71 to 75, 77's desk archive 0048, 78's notifications 0049, 83's friend requests 0050, 84's 90-minute mark 0051, 88's time and skill boards 0052 and 89's report retention 0053; all additive). The Worker deploys itself on the push to main; check the dashboard shows it current.

## From From Tier 7: messages, the board and the roadmap, item 46

    2. In `workers/api`: `npx wrangler d1 migrations apply guerillatype --remote` (migration 0023, messages).
    4. `npx wrangler deploy`. It carries the `MESSAGE_LIMIT` rate-limit binding and `ALERT_DAILY_LIMIT` (10 alerts a day, beside the 90 sign-in mails, under Resend's 100).

## From From Tier 7: messages, the board and the roadmap, item 47

    1. In `workers/api`: `npx wrangler d1 migrations apply guerillatype --remote` (migration 0027, the board: two new tables and one column on messages, additive, so the running Worker keeps working).
    2. `npx wrangler deploy`. Until then the board says it could not be loaded, the desk offers no Publish to board, and the contact form's two new boxes are not kept.

## From From Tier 7: messages, the board and the roadmap, item 48

    1. In `workers/api`: `npx wrangler d1 migrations apply guerillatype --remote` (migration 0028: four new tables and the inbox's `posts` column, additive, so the running Worker keeps working). Apply it before the deploy: the new Worker reads the column.
    2. `npx wrangler deploy`. Until then a post's page shows no Vote or Follow, the inbox shows no Posts you follow, and the desk shows no counts, asks or Merge.

## From From Tier 7: messages, the board and the roadmap, item 50

    1. In `workers/api`: `npx wrangler d1 migrations apply guerillatype --remote` (migration 0029: the `estimate` column on board_posts and the `board_private` table, additive, so the running Worker keeps working). Apply it before the deploy: the new Worker reads the column.
    2. Deploy the Worker (`npx wrangler deploy`), then rebuild the site so the contact page carries the latest copy of the board.

## From 5. Launch accounts (owner)

- [ ] `wrangler deploy` the account service. It carries migrations 0005 to 0009, the `SYNC_LIMIT` and `SOCIAL_LIMIT` rate-limit bindings and the hourly cron (`17 * * * *`). Never set `DEV_LINKS` in production.
- [ ] Site totals by period (built 22 November 2026 on `task/totals`), once it is merged: in `workers/api`, `npx wrangler deploy`. No migration: `site_totals` already keeps one row a UTC day and counter (migration 0011). Until the deploy, the page shows All time as before, and the other periods and two dates say the totals could not be loaded.
- [ ] The days each account was active (built 28 November 2026 on `task/active-days`), once it is merged: in `workers/api`, `npx wrangler d1 migrations apply guerillatype --remote` applies `0071_active_days`, which only adds the table `active_days` (one row for each account and each UTC day it was active) and an index. The Worker also makes both itself if this step is skipped, so the order is not critical, but run it first. Then `npx wrangler deploy`. Until a day has passed, the desk's retention figures have little to show.
- [ ] Selling back in the Supply Depot (release 196): in `workers/api`, `npx wrangler d1 migrations apply guerillatype --remote` applies `0072_trade_sales`, which only adds the table of sales back. It must run before the Trading Post sells back, so apply it before or with the deploy of the account service.
- [ ] Quarters through the Trading Post (release 199): the same command applies `0074_trade_quarters`, which only adds the table of quarters purchases. It must run before the Trading Post sells quarters.
- Word chain's words (release 210): the account service imports the same word list as the page (src/data/quiz/chain-words.json, 134,070 words). When accounts launch, deploy the account service with the site, or a ranked chain using a newly added word is refused from the board as a mismatch. The list now accepts many rare 1913 words and a few informal ones ("blokes"), as decided.
- [ ] Discover and open duels (release 203, built on `task/194`): in `workers/api`, `npx wrangler d1 migrations apply guerillatype --remote` applies `0075_discover_open_duels_listed`, which only adds the table `open_duel_unlisted` (a duel its maker took off the list). It must run before Discover and the list of open duels launch, so apply it before or with the deploy of the account service. Show me in Discover and List my open duels need nothing new: they are rows in `opt_outs`, which already exists.

## From Tier 8: competing and comparing, item 54

    1. In `workers/api`: `npx wrangler d1 migrations apply guerillatype --remote` (migration 0030: the `lb_runs` table, additive, so the running Worker keeps working).
    2. `npx wrangler deploy`. Until then the page says "Most improved is not ready yet. Try again later." and shows nothing else.

## From Tier 8: competing and comparing, item 55

    1. In `workers/api`: `npx wrangler d1 migrations apply guerillatype --remote` (migration 0034: `league_members`, `league_places`, `league_weeks`, additive; 0031 to 0033 are 60 to 62's).
    2. `npx wrangler deploy`. Until then the page says "Weekly leagues are not ready yet. Try again later." and shows nothing else. The first boards come on the first Monday after the deploy, for members who submitted a ranked run the week before; a member who joins before then sees "You have no board this week."

## From Tier 10: events, teams and groups, item 63

    1. In `workers/api`: `npx wrangler d1 migrations apply guerillatype --remote` (migration 0035: the `hour_runs` table, additive; the Worker also makes it on first use).
    2. `npx wrangler deploy`. Until then the page says "The weekly hour is not ready yet. Try again later." and Compete's line still counts down.
