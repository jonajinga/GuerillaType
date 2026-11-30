## XP and levels

Your level measures skill, not time spent. It is your measured speed: how fast you would type everyday text in your language. It comes from the last few thousand keys you pressed, with each mistake counted as the time it takes to fix.

Each level is 5 wpm wide. Level 13 is 60 up to 65 wpm. You keep a level until you fall below it by more than 2 wpm or 3 percent of your speed, whichever is larger, so one run does not change it.

**What counts.** Every word list, in every language, and also code, books, quotes, lessons and your texts. Your level is measured in the language you type most on a layout. Each keyboard layout has its own level, as do typing on a touch screen and typing in Cyrillic or Greek.

**What does not.** Runs with assists or modifiers, flagged runs, failed runs, runs under 10 seconds, and runs in an alphabet other than Latin, Cyrillic or Greek. Only runs of 30 seconds or longer set your speed.

**XP.** XP adds three things: your measured speed (100 for each wpm), the speed of each key and of each word in your language's 1k list (10 for each wpm of the average), and your consistency (5 for each point). It rises when you improve and falls when you slip. One bad run moves it a little. Time away changes nothing.

**Solid keys and mastered words.** A key is solid, and a word mastered, when it is as fast as the floor of your next level, at 95 percent accuracy or better. Spaces between words count, as they do in a run's speed.

A word's speed comes from the pairs of letters in it, so a word you have not typed can count once its pairs are fast. These counts grow as you near the next level and start lower again when you reach it.

**Ranks.** Each level has a rank: {% for r in ranks %}{% if loop.last %}and {% endif %}{{ r.name }} for levels {{ r.levels }}{% if loop.last %}.{% else %}, {% endif %}{% endfor %} Your rank follows your level up and down, with the same grace. Stats and the You page show your rank with its insignia, and the speed where the next rank begins. [Ranks](/ranks/) shows every rank with its insignia, and how far you are from the next.{% if site.accounts.enabled %} Signed in, your rank shows before your codename in the Field Post, in duels and on your public page, beside it in friends lists, and after it on the leaderboards. Its insignia shows once: before the rank's name, or as a patch at the lower left of your picture. Beside your codename it comes from the skill the server measured from your ranked runs on the boards, or, without those, from the level your public page shows. With neither, your codename shows alone.{% endif %}

Stats, under Level and XP, shows what changed in your last run, which keys are solid, and how many words of each list you have mastered.
