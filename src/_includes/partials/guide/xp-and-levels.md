## Measured speed and levels

Your level measures skill, not time spent. Your measured speed is how fast you would type everyday text in your language, and your level is that speed in steps of 5 wpm. It comes from the last few thousand keys you pressed, with each mistake counted as the time it takes to fix.

### How a level is counted

Each level is {{ rankRules.step }} wpm wide. Level 13 is 60 up to 65 wpm. You keep a level until you fall below it by more than {{ rankRules.hold }} wpm or {{ rankRules.holdPercent }} percent of your speed, whichever is larger, so one run does not change it.

Each level belongs to a rank. [Ranks](/guide/ranks/) lists them, and tells how you earn one.

### What counts toward your level

Every word list, in every language, and also code, books, quotes, lessons, and your texts. Your level is measured in the language you type most on a layout. Each keyboard layout has its own level, as do typing on a touch screen and typing in Cyrillic or Greek.

### What does not count toward your level

Runs with assists or modifiers, flagged runs, failed runs, runs under 10 seconds, and runs in an alphabet other than Latin, Cyrillic, or Greek. Only runs of {{ rankRules.paceSeconds }} seconds or longer set your speed.

### How measured speed is worked out

The skill model keeps the pace of your last few thousand key presses, and how much slower or faster each key and each pair of keys is than that pace. From these it works out how fast you would type a fixed text of everyday words in your language, with common words counted most. Your measured speed is that speed. It rises when you improve and falls when you slip. One bad run moves it a little. Time away changes nothing.

### What a solid key and a mastered word are

A key is solid, and a word mastered, when it is as fast as the floor of your next level, at 95 percent accuracy or better. Spaces between words count, as they do in a run's speed.

A word's speed comes from the pairs of letters in it, so a word you have not typed can count once its pairs are fast. These counts grow as you near the next level and start lower again when you reach it.

### Where to see your level

[Stats](/stats/#level), under Level and measured speed, shows what changed in your last run, which keys are solid, and how many words of each list you have mastered. The top of [You](/menu/you/) shows your level on a keycap.
