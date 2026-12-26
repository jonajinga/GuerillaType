## Auto-advance to the next run

Auto-advance skips the results card and goes straight into the next run. It has one switch for each kind of practice, all off at first. Your stats are saved either way, and <kbd>Esc</kbd> or **End test** always shows the card.

### The switches

Each switch is in [Settings, After a run](/settings/after-a-run/#pref-autoAdvance-time), under **Auto-advance**. **Auto-advance** in the test's Options switches it for the kind you are in; see [The test bar and options](/guide/the-test-bar-and-options/).

| Switch | What starts next |
| --- | --- |
| [Time tests](/settings/after-a-run/#pref-autoAdvance-time) | Fresh text, the same duration and language. |
| [Word tests](/settings/after-a-run/#pref-autoAdvance-words) | Fresh text, the same word count and language. |
| [Quotes](/settings/after-a-run/#pref-autoAdvance-quote) | The next quote in the collection, or a new random one of the same length. |
| [Adaptive](/settings/after-a-run/#pref-autoAdvance-adaptive) | A fresh set of your weak keys. |
| [Letters](/settings/after-a-run/#pref-autoAdvance-letters) | The next run, with a new letter in it when one unlocks. |
| [Your texts](/settings/after-a-run/#pref-autoAdvance-custom) | The next segment of the text. The card still shows on the last segment. |
| [Library books](/settings/after-a-run/#pref-autoAdvance-book) | The next page, rolling into the next chapter. |
| [Lessons](/settings/after-a-run/#pref-autoAdvance-lesson) | The next lesson. A line says whether you passed. Mastery is recorded only on a pass. |
| [Drills](/settings/after-a-run/#pref-autoAdvance-drill) | The next drill in the list. |
| [Challenges](/settings/after-a-run/#pref-autoAdvance-challenge) | The next challenge, cleared or missed. A line says which, and by how much. |
| [Idioms](/settings/after-a-run/#pref-autoAdvance-idiom) | The next idiom you have not completed. |
| [Poems](/settings/after-a-run/#pref-autoAdvance-poem) | The next poem you have not completed. |
| [Parables](/settings/after-a-run/#pref-autoAdvance-parable) | The next parable you have not completed. |

A few other kinds of practice, such as dialogue passages, dictionary entries, Wikipedia articles, songs, rhymes, and facts, have the switch in the test's Options only.

### When the card still shows

{% guideFlow "What happens when a run ends" %}
end: A run ends [strong]
on: Is Auto-advance | on for this kind?
must: Ranked, ended by | you, not saved, or | a break due?
more: Is there a next | one to go to?
card: The results card | shows
next: The next run | starts at once
end -> on
on -> card
on -> must
must -> card
must -> more
more -> card
more -> next
- A run ends.
- With the switch off, the results card shows.
- A ranked run, a run you end with Esc or End test, a run that is not saved, and a run where a break reminder falls due all show the card.
- At the end of a text, a book, the course, or a list there is nothing next, so the card shows.
- Otherwise the next run starts at once.
{% endguideFlow %}

Zen and tape zen only end when you stop them, so they always show the card.

### After it advances

A one-line strip above the text says how the run you skipped went, such as the page you finished, whether you passed a lesson, or whether a challenge was cleared, with your speed and accuracy. It goes away after 8 seconds. A new personal best, or an achievement the run earned, shows in a short message instead of on a card.

### Starting the next run on a touch screen

On a phone or tablet, the next run takes your next key on the site's own keys. If you chose your device's keyboard and it has closed, one tap on the text starts the run. On a physical keyboard, turn on [**This device has a physical keyboard**](/settings/keyboard/#pref-physicalKeyboard) and no tap is needed. [A physical keyboard on a phone or tablet](/guide/physical-keyboard-on-a-phone/) explains it.
