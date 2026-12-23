# GuerillaCoin from achievements, challenges and leaderboards

The owner's decision of November 29, 2026: "I agree with all recommendations, go ahead." The owner asked whether achievements, challenges and leaderboards should earn GuerillaCoin, and whether prices would then have to rise. These are the recommendations the owner accepted, and the releases that carry them out.

## Where coins stand

The table is `REWARDS` in `src/assets/js/engine/depot.js`; the pages, the guide and the Shop's help read it, so no figure is written by hand twice. As of December 22, 2026:

| What | Coins | How often |
| --- | --- | --- |
| The first run finished, at any speed | 50 | Once |
| A daily mission | 10 | Each day |
| A weekly mission | 50 | Each week |
| A campaign, any five of a week's dailies | 100 | Each week |
| A monthly mission | 200 | Each month |
| Your year's mission | 1,000 | Each of your own years |
| A supply drop | 15 | At most one a day |
| A Service milestone | 20 | Up to five a week |
| A live race finished (accounts) | 2 | Up to ten a day |
| An achievement | 10 | Once each |

A person who does everything the missions ask, finds a drop every day and reaches every milestone earns about 25,000 a year: dailies 3,650, weeklies 2,600, monthlies 2,400, the year's 1,000, campaigns 5,200, drops 5,475 and Service 5,200, and live races on top. The 551 achievements are a fixed 5,510 more, once. Everything sold in the Shop costs 38,600 (341 Standard, 101 Rare and 16 Unique), so the long goals stay long, and nobody runs out of things to want.

## What changed on December 22, 2026

The owner approved these with the plan for the Shop and Trades.

1. **A campaign asks for any five of the seven days**, from the week of December 21, 2026 (`CAMPAIGN_FIVE_FROM`). Seven in a row made one missed day cost a whole week's work. A week before it keeps the rule it had, with no back pay.
2. **The two feats for a 100-day streak ask for 100 days of practice**, in a row or not: the Signal flare frame and the hundred-day board. A streak of 100 is 100 days of practice, so nobody loses one.
3. **Every supply drop holds 15 coins**, the middle of the old 5 to 25, for drops from December 28, 2026 on (`DROP_EVEN_FROM`). An older one keeps its own. The amount is not a game of chance, and two devices always agree.
4. **The first run a person finishes pays 50, once**, the price of a Standard item, so the Shop means something on the first day. Everyone who had typed before it is paid it too. One line on that results card says what the coins are for, and is never shown again.
5. **The year's mission runs from a person's own first day** (`yearPeriod` in `engine/missions.js`), so someone who starts in the fall is not asked for a year's typing in a few weeks. The year of 2026 counts from January 1 for everyone and runs on to a person's own day in 2027, so nothing counted is lost. Its id stays `annual:<year it begins in>`.
6. **The Shop's help names every way to earn**, Service milestones and live races with the rest.

## The decisions

1. **Achievements pay once.** Each achievement pays 10 coins the first time it is earned, and never again. There are 505, so the whole pool is about 5,000 coins: a fixed sum, not a rate, so racing through them only brings the same sum sooner. Every achievement pays the same, so a feat of speed pays no more than steady practice.
2. **Back pay.** Achievements already earned pay on the day the release ships, once. Counting only from launch would punish people who played early.
3. **Prices stay as they are.** Raising them would charge everyone for a pool paid once, make coins already earned worth less, be unfair to people who bought at the old price, and move what the Trading Post pays on a sale back. If people need more to aim for, more goes at the top: Unique items and Quarters.
4. **Repeatable play pays only through missions.** Games, duels and races can be played without end, so none of them pays per play. They join the mission pools ("win three duels this week"), paid at the mission's usual reward, so the yearly ceiling stays where it is. The speed challenges are cleared once and already have achievements, so they are covered by decision 1.
5. **Leaderboards pay for taking part, never for placing.** Ranked missions ("post three ranked runs this week") join the weekly and monthly pools. Without an account, the same week's mission is an equal one anyone can do ("beat your own best three times"), so a person with no account can still earn every coin (accounts lock nothing).
6. **A place on a board earns honor, not coins.** At the close of each season (a quarter, `YYYY-Qn` on the boards), the top three on each ranked board earn a season badge and title, kept for good and shown on the profile. Revolutionary gear, earned by feats and never sold, may be added to the top place later. The account service already checks ranked runs, so these honors are given there and are hard to fake. Accounts only, and every one of them can be turned off from showing, as every feature that shows a person to others can.
7. **The coin stays a reward for showing up.** After both releases a perfect year of missions and drops still earns close to 20,000 coins, plus the one-time pool from achievements.

## C1. Achievements and repeatable play earn coins (release 206)

- `engine/depot.js`: `earned` gains every achievement earned, 10 each, as ids `ach:<achievement id>`, counted again from the profile like missions and kept in `profile.depot.banked` once seen. Back pay is simply the first count.
- The Trading Post (`workers/api/src/social/trading-post.ts`, POST /trade/earn) learns `ach:` ids at 10 coins each, checked against the achievement catalog's ids, so an account's purse follows.
- Mission pools (`engine/missions.js`): games, duels and races join the weekly and monthly pools; ranked missions join them with an equal mission put in its place when accounts are off or the person is signed out.
- The Depot, the guide and the Field Manual say how coins are earned, true in both builds.
- Gates: `depot`, `trading-post`, `missions` (or the gate that reads missions.js), `achievements`, `voice`, `changelog`, `calm` in both builds; Worker tests for /trade/earn.

## C2. Season honors on the boards (a release after the dictionary page; it needs accounts launched)

Done in release 270 (December 1, 2026): workers/api/src/lb/honors.ts and migration 0077 record the top three of each ranked board a week after a UTC season closes, once, in the board's order (the Daily by each person's fastest day of the season, the Weekly challenge by the weeks that began in it; never the text of the year). The public profile and You show them; Show my season honors, on Your public page, is read by the server. Titles name the season as winter (January to March), spring, summer or fall: the owner's example, "winter 2026", fixed the names.

- At a season's close the account service records the top three on each ranked board (a migration, additive). A profile shows them, with a switch to hide them, as the privacy page says.
- No coins. Accounts only; its What's new entry says `accounts: true`.
- Gates: `ranks`, `public-profile`, `settings-pages`, `calm`, `changelog`, `voice` in both builds; Worker tests.
