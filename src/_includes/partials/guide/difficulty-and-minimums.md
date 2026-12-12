<h2 id="difficulty-and-minimums">Difficulty and minimums</h2>

Difficulty and the minimums decide what fails a test. A failed test shows its results card with the reason, and is then forgotten: it is not saved, sets no personal best, and counts toward nothing.

### What each difficulty does

**[Difficulty](/settings/typing-test/#pref-difficulty)** has three choices, in Typing test, under Difficulty.

| Choice | A test fails when |
|---|---|
| Normal | Difficulty does not fail a test. The minimums still can. |
| Expert | You leave a word with a mistake in it. The test is judged when you type the space after the word, and again at the last word. |
| Master | You press the first wrong key. |

Expert and Master are [rule levels](/guide/rule-levels/), and each keeps personal bests of its own. The card says why a test failed, for example "a wrong key, on master difficulty".

### Opposite-hand Shift

**[Opposite-hand Shift](/settings/typing-test/#pref-oppositeShift)** counts a capital only when you hold the Shift on the other hand from its letter, the way touch typists are taught: the right Shift for `A`, the left Shift for `J`. A capital typed with the wrong Shift, or with Caps Lock and no Shift, is a wrong key.

- The hand is the one your [keyboard layout](/settings/keyboard/#set-layout) gives the letter. A letter the layout cannot place is not judged.
- Only a physical keyboard is judged. A phone's keyboard and the on-screen keyboard are not.
- Ignore capitalization turns it off.
- A test with it is Strict, unless it is Assisted, Expert, or Master. Under Expert or Master a wrong Shift fails the test as any wrong key does.

The results card says how many capitals used the wrong Shift.

### The three minimums

Open **Minimums**, under Difficulty in [Typing test](/settings/typing-test/). A test that drops under a number you set ends there and fails. Empty, or 0, is off.

- **[Minimum speed](/settings/typing-test/#pref-minWpm)** is judged at the end of each word from the third word on, and once more at the finish. The first seconds of a test cannot fail it.
- **[Minimum accuracy (%)](/settings/typing-test/#pref-minAcc)** is judged at the same times.
- **[Minimum burst](/settings/typing-test/#pref-minBurst)** is the speed of a single word, judged each time you finish one.

### Burst for long words

**[Burst for long words](/settings/typing-test/#pref-minBurstMode)** has two choices. *Fixed* holds every word to the same number. *Flex* lowers the number for a word longer than five letters by 10 percent for each letter over five, down to half of it.

### Where difficulty and the minimums apply

Difficulty and the three minimums always apply to tests. Turn on a kind of practice to have them apply there too, under **[Also in practice](/settings/typing-test/#pref-failRulesAlso)** on the same Minimums page: {% for g in ruleGroups %}{% if loop.last %}or {% endif %}{{ g.noun }}{% if not loop.last %}; {% endif %}{% endfor %}. None is on at first, so a lesson, a drill, or a book page never fails for a test's minimum unless you choose it.

- A lesson still needs {{ course.passAcc }}% accuracy, and its stage's speed, to pass.
- A practice run that fails says that you chose to have your difficulty and minimums apply to it.
- A challenge never uses your difficulty or minimums. It is judged by its own rules and goal.
{% if site.accounts.enabled %}- A ranked run uses the default settings.
{% endif %}
The other rules, the assists and Mistakes, apply to practice as they do to tests. See [Test rules](/guide/test-behavior/).
