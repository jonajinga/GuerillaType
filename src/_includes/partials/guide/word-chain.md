<h2 id="word-chain-mode">Word chain</h2>

Word chain is a word game in the typing test. A letter is drawn, you type a word that starts with it, and each next word starts with the last letter of the one before. Your longest chain is your best.

### How a chain goes

In the typing test, a letter is drawn and shown above the area, with your chain so far under it. Type a word that starts with it and press <kbd>Space</kbd> or <kbd>Enter</kbd>. The next word starts with the last letter of that one, and so on.

### Which words count in a chain

Any of the {{ puzzleModes.counts.chain | num }} words of the word list counts, once a chain: every headword of Webster's dictionary of 1913 and every word of the site's English lists, so everyday words, plurals, and past tenses count, such as eagle, children, and jumped, and so do newer words, such as pizza and email.

A word that does not count is not added, and one line says why: it is not in the word list, it starts with another letter, or it is in the chain already. A word the list does not know has a link, Suggest it, that opens the [Contact](/contact/) with the word filled in.

### How a chain ends

The chain ends when you press <kbd>Esc</kbd>, or **End the run** on a phone, or after a minute with no key, and the seconds left show in its last 15 seconds. The results card shows the words in the chain, and the chain itself. Your longest chain is your best.{% if site.accounts.enabled %} Signed in, a chain goes on the [Word chain board](/leaderboards/games/?board=chain) when it ends, if Post my runs to the boards is on, and a line on the results card says where it went. A chain of fewer than 10 letters stays off the board. See [Game boards](/leaderboards/games/).{% endif %}
