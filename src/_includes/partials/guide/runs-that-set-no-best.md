## Runs that set no best

A personal best comes only from a test that is finished, long enough, and typed with no modifier. A run that sets none is still saved, and it still counts for stats, measured speed, and streaks. The results card says why.

### What a personal best needs

A run may set a personal best when all of these hold.

1. It is a timed, word, quote, dialogue, or dictionary test chosen in the test bar. Practice never sets a test best.
2. It reached its own end: the time ran out, or you typed the last word. <kbd>Esc</kbd> and **End test** do not count.
3. It is at least 15 seconds or 10 words long. A quote, a dialogue passage, or a dictionary entry may be any length.
4. You did not pause it. Pause, opening Settings or Stats over the test, and leaving the tab all pause a run.
5. In a timed test, you pressed a key in the last 5 seconds.
6. It is not a **Repeat** of the words you just typed.
7. No modifier changed it. See [Modifiers](/guide/test-modifiers/).
8. It was not flagged as faster than a person types, which is over {{ site.flagWpm }} wpm.

### The checks, in order

{% guideFlow "The checks a run passes to set a personal best" %}
start: A run ends [strong]
a: Practice, ranked | or from a link?
b: Modifiers on?
c: Shorter than the | minimum length?
d: Ended early | or paused?
e: Quiet at the end | or a Repeat?
best: May set a | personal best
start -> a
a -> b
b -> c
c -> d
d -> e
e -> best
- A run that is practice, a ranked run, or a run from a link sets no best.
- A test with a modifier on sets no best.
- A test shorter than the minimum length sets no best.
- A test that ended early or was paused sets no best.
- A timed test with no key at the end, or a Repeat, sets no best.
- A test that passes every check may set a personal best.
{% endguideFlow %}

### Each setup keeps its own best

A best is kept for each setup of a test: its length, its word list, punctuation and numbers, British spelling, its [rule level](/guide/rule-levels/), and your keyboard layout. A faster run of another setup does not replace it. See [Personal bests](/guide/personal-bests/).

### What the card says

When a test sets no best, the line under the results heading starts "Saved." and then gives the reason and what to do. If more than one reason applies, it names the first in this table.

| Reason | What the card says |
|---|---|
| Modifiers | A run with modifiers sets no best. Turn the modifiers off to set one. |
| Too short | Shorter than 15 seconds, so this run sets no best. Choose 15 seconds or more to set one. For a word test it says "Fewer than 10 words" and "Choose 10 words or more." |
| Ended early | Ended early, so this run sets no best. Finish a test to set one. |
| Paused | Paused, so this run sets no best. Type a test from start to end without a pause to set one. |
| Quiet at the end | No key in the last 5 seconds, so this run sets no best. Keep typing to the end of a test to set one. |
| Repeat | The same words again, so this run sets no best. Start a new test to set one. |

### A quote keeps a best of its own

A quote test has two bests. One is for its length. The other is for the quote itself, for each rule level and keyboard layout. A Repeat of a quote sets no best for its length, but it can still beat the quote's own best, since typing the same quote faster is the point. An early end, a pause, a modifier, or a flag stops both.

### Runs that are not saved at all

A test that fails its difficulty or a minimum shows its results card and is then forgotten: it is not saved and sets no best. See [Difficulty and minimums](/guide/difficulty-and-minimums/). A run you end early with fewer than 20 keystrokes, or under 5 seconds of typing, is not saved either.
