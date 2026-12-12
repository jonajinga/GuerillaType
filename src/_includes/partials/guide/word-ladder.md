<h2 id="word-ladder-mode">Word ladder</h2>

Word ladder changes one word into another, one letter at a time, and every step must be a word: COLD, CORD, CARD, WARD, WARM. You win by reaching the last word in as few steps as you can.

### How a ladder is climbed

In the typing test, the word you are on is shown above the area, with the word to reach and the fewest steps it can be done in, and your ladder so far under it. Type the next word and press <kbd>Space</kbd> or <kbd>Enter</kbd>. A step counts when it is a word of [Word chain](/guide/word-chain/)'s list, as long as the word you are on, with one letter changed. A step that does not count is not added, and one line says why. You may go back to a word you left. The ladder is climbed when you reach the last word; <kbd>Esc</kbd>, or **End the run** on a phone, gives it up.

### Today's ladder and any ladder

Choose in the test bar **Today's ladder**, the same for everyone on a day, which changes at midnight UTC, or **Any ladder**, one of the {{ puzzleModes.counts.ladder | num }} at random. Each runs between two common words of four or five letters, in 3 to 7 steps at the fewest, and the fewest steps can always be climbed on common words.

### What a ladder run counts for

The results card shows your steps against the fewest, the time, your speed, your ladder, and one ladder of the fewest steps. Each choice keeps a best: the fewest steps over the shortest, and then the quicker climb.{% if site.accounts.enabled %} Signed in, today's ladder goes on the [Word ladder board](/leaderboards/games/?board=ladder) when you climb it, if Post my runs to the boards is on, and a line on the results card says where it went. It counts once a day, the first climb, since everyone has the same ladder. See [Game boards](/leaderboards/games/).{% endif %}
