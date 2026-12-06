# GuerillaCoin from achievements, challenges and leaderboards

The owner's decision of November 29, 2026: "I agree with all recommendations, go ahead." The owner asked whether achievements, challenges and leaderboards should earn GuerillaCoin, and whether prices would then have to rise. These are the recommendations the owner accepted, and the releases that carry them out.

## Where coins stand

Coins come from missions and the daily supply drop (`src/assets/js/engine/depot.js`, REWARDS and DROP_MIN to DROP_MAX). A person who never misses a day earns about 20,000 a year: dailies 3,650, weeklies 2,600, monthlies 2,400, the annual 1,000, campaigns 5,200, and drops about 5,500. Everything sold in the Depot costs 31,350 (327 Standard, 76 Rare and 9 Unique), and Quarters costs more on top. The long goals are already long.

## The decisions

1. **Achievements pay once.** Each achievement pays 10 coins the first time it is earned, and never again. There are 505, so the whole pool is about 5,000 coins: a fixed sum, not a rate, so racing through them only brings the same sum sooner. Every achievement pays the same, so a feat of speed pays no more than steady practice.
2. **Back pay.** Achievements already earned pay on the day the release ships, once. Counting only from launch would punish people who played early.
3. **Prices stay as they are.** Raising them would charge everyone for a pool paid once, make coins already earned worth less, be unfair to people who bought at the old price, and move what the Trading Post pays on a sale back. If people need more to aim for, more goes at the top: Unique items and Quarters.
4. **Repeatable play pays only through missions.** Games, duels and races can be played without end, so none of them pays per play. They join the mission pools ("win three duels this week"), paid at the mission's usual reward, so the yearly ceiling stays where it is. The speed challenges are cleared once and already have achievements, so they are covered by decision 1.
5. **Leaderboards pay for taking part, never for placing.** Ranked missions ("post three ranked runs this week") join the weekly and monthly pools. Without an account, the same week's mission is an equal one anyone can do ("beat your own best three times"), so a person with no account can still earn every coin (accounts lock nothing).
6. **A place on a board earns honor, not coins.** At the close of each season (a quarter, `YYYY-Qn` on the boards), the top three on each ranked board earn a season badge and title, kept for good and shown on the profile. Revolutionary gear, earned by feats and never sold, may be added to the top place later. The account service already checks ranked runs, so these honors are given there and are hard to fake. Accounts only, and every one of them can be turned off from showing, as every feature that shows a person to others can.
7. **The coin stays a reward for showing up.** After both releases a perfect year still earns close to 20,000 coins, plus the one-time pool of about 5,000 from achievements.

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
