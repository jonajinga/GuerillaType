<h2 id="personal-bests">Personal bests</h2>

A personal best is the fastest counted test you have typed on one setup. Only a test can set one, and only when it meets a few rules, so a best always compares like with like.

### When a run sets a personal best

{% guideFlow "Does a run set a personal best?" %}
run: A run ends [strong]
kind: A test from | the mode bar?
practice: Practice. Saved, | no test best
rules: Typed to its end, | long enough, no | pause, no modifier?
saved: Saved, with | the reason shown
beat: Faster than the | best for its setup?
best: New personal best [strong]
run -> kind
kind -> practice
kind -> rules
rules -> saved
rules -> beat
beat -> best
- A run ends, and the results card opens.
- Only a test from the mode bar can set a best: time, words, quote, dialogue or dictionary. Everything else is practice, which is saved and counts toward your stats.
- A test must reach its own end, be at least 15 seconds or 10 words long, and not be paused. A timed test needs a key in its last 5 seconds, and no modifier may have changed the words.
- A test that fails any of these is still saved, and the card says why.
- A test that is faster than the best for its setup is a new personal best.
{% endguideFlow %}

### The rules, one by one

A test sets a best only when every one of these holds:

- It reached its own end: the bell, the last word, or the end of the quote. `Esc` or **End test** does not.
- It is at least 15 seconds or 10 words long. A quote, a passage of dialogue or a dictionary entry may be any length.
- You did not pause it.
- A timed test had a key in its last 5 seconds.
- It is not a **Repeat**, which types the same words again.
- No [modifier](/guide/test-modifiers/) changed it, since a modified test is a different test.

[Runs that set no best](/guide/runs-that-set-no-best/) goes through each reason. A test that sets no best is still saved. The results card says why, in a line such as "Paused, so this run sets no best", with what to do to set one.

### What a setup is

Each setup keeps its own best. A setup is the kind and length of the test, its [word list](/guide/word-lists/), [punctuation and numbers](/guide/punctuation-and-numbers/), British spelling, its rules, and your keyboard layout. A 60-second test on English 1k with punctuation is one setup, and the same test without punctuation is another.

The rules are one of five words: standard, assisted, strict, expert or master. A test is assisted when any assist is on. Otherwise it is expert or master by its difficulty, then strict with Opposite-hand Shift on, and otherwise standard. [Test behavior](/guide/test-behavior/) describes them.

### Quotes, dialogue and dictionary

A quote, a passage of dialogue and a dictionary entry have no word list or extras. Each keeps a best for each length. A quote also keeps a best of its own, for each set of rules and layout. **Repeat** may set a quote's own best, but it never sets the best for its length. The results card says your best on the quote.

### Where your bests are

[Stats](/stats/) lists every best in **Personal bests**, in its Runs and bests report. They are grouped as Timed tests, Word tests, Quotes, Dialogue and Dictionary, and each is named by its setup in words. The section appears once you have set a best.
