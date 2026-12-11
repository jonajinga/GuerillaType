## XP and levels

Your level measures skill, not time spent. It is your measured speed: how fast you would type everyday text in your language. It comes from the last few thousand keys you pressed, with each mistake counted as the time it takes to fix.

Each level is 5 wpm wide. Level 13 is 60 up to 65 wpm. You keep a level until you fall below it by more than 2 wpm or 3 percent of your speed, whichever is larger, so one run does not change it.

**What counts.** Every word list, in every language, and also code, books, quotes, lessons and your texts. Your level is measured in the language you type most on a layout. Each keyboard layout has its own level, as do typing on a touch screen and typing in Cyrillic or Greek.

**What does not.** Runs with assists or modifiers, flagged runs, failed runs, runs under 10 seconds, and runs in an alphabet other than Latin, Cyrillic or Greek. Only runs of 30 seconds or longer set your speed.

**XP.** XP adds three things: your measured speed (100 for each wpm), the speed of each key and of each word in your language's 1k list (10 for each wpm of the average), and your consistency (5 for each point). It rises when you improve and falls when you slip. One bad run moves it a little. Time away changes nothing.

**Solid keys and mastered words.** A key is solid, and a word mastered, when it is as fast as the floor of your next level, at 95 percent accuracy or better. Spaces between words count, as they do in a run's speed.

A word's speed comes from the pairs of letters in it, so a word you have not typed can count once its pairs are fast. These counts grow as you near the next level and start lower again when you reach it.

**Ranks.** Each level has a rank: {% for r in ranks %}{% if loop.last %}and {% endif %}{{ r.name }} for levels {{ r.levels }}{% if loop.last %}.{% else %}, {% endif %}{% endfor %} You earn a rank with ten runs at its first level or above, and you keep it for good, even in a slow week. Each level inside a rank is a grade, shown as a pip under the insignia where it is large enough to hold one: a pip fills for each level you have reached in the rank, and a slow week never takes the rank itself. A run counts if it counts toward your level (see What counts and What does not, above). Your level still moves with your speed, and when it is in another rank than yours, a quiet line under your rank says so, as in "Typing at Squad Leader pace this week". Stats shows your rank with its insignia and the speed where the next rank begins, and You shows it at the top of the page. [Ranks](/ranks/) shows every rank with its insignia, how many of the ten runs you have toward the next, and how far you are from it.{% if site.accounts.enabled %} Signed in, your rank has its own line above your codename on You, on your public page and in your picture's menu, comes before it in the inbox and in duels, beside it in friends lists, and after it on the leaderboards. Its insignia shows once: before the rank's name, or as a patch at the lower left of your picture. Your account keeps the highest rank your devices and your ranked runs on the boards have earned, and your devices take it from it, so every device shows the same one. Beside your codename it is that rank, or, before your account has kept one, the rank of the level the server measured from your ranked runs, or of the level your public page shows. With none of these, your codename shows alone.{% endif %}

{% guideChart "The speed each rank begins at", ranks | chartRows("name", "fromWpm"), "wpm", "Rank" %}

Stats, under Level and XP, shows what changed in your last run, which keys are solid, and how many words of each list you have mastered.
