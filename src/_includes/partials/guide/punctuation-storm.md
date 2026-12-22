## Punctuation Storm

[Punctuation Storm](/practice/storm/) rains fragments full of punctuation, and you type each one exactly before it reaches the gutter. It trains the punctuation keys.

{% guideTabs "Device" %}
{% guideTab "On a phone" %}
{% guideShot "game-storm", "phone", "The Punctuation Storm start screen on a phone: a Games link, the title on two lines with a pin button and an information button, three mode tabs named Mixed, Prose, and Code with Mixed chosen, and a wide Start button.", "The Punctuation Storm start screen on a phone." %}
{% endguideTab %}
{% guideTab "On a computer" %}
{% guideShot "game-storm", "computer", "The Punctuation Storm start screen on a computer: a Games link, the title with a pin button and an information button, three mode tabs named Mixed, Prose, and Code with Mixed chosen, and a wide Start button.", "The Punctuation Storm start screen on a computer." %}
{% endguideTab %}
{% endguideTabs %}

### What you do in Punctuation Storm

Fragments such as `("wait,")` and `x = {a: 1};` fall in lanes. Type one exactly and it clears the moment it matches. Spaces are part of it, so there is no key to press after the last character. A key that starts no fragment on screen is counted and not typed.

### How a round of Punctuation Storm begins and ends

Choose a mode and press **Start**. After the countdown the first fragment falls. A fragment that reaches the gutter costs a shield, and you have 3. When the third is gone the storm wins and the round ends. Pause, then **End round**, ends it early.

### How Punctuation Storm is scored

A fragment scores 10 points for each punctuation mark and 1 for each character, and 10% more for each fragment already in your combo. A wrong key, or a fragment that reaches the gutter, breaks the combo.

The storm builds with time alone: fragments come more often and fall faster the longer you last, for about a minute and a half, and then it holds. How well you play changes nothing about it.

### The modes of Punctuation Storm

| Mode | What happens |
|---|---|
{% for g in games %}{% if g.id == "storm" %}{% for m in g.modes %}| {{ m.label }} | {{ m.line }} |
{% endfor %}{% endif %}{% endfor %}

### The keys in Punctuation Storm

{% guideTabs "Device" %}
{% guideTab "On a phone" %}
Type on your phone's keyboard, or on the site's own typing keyboard if you turned it on under [Typing keyboard](/settings/keyboard/#pref-mobileKeyboard). A curly quote or a dash from your phone's keyboard types its plain key, and two hyphens stand for a dash. A phone held upright has 2 lanes, so no more than 4 fragments fall at once. The keyboard's Return key empties the line, and the Pause button at the start of the bar above the round pauses.
{% endguideTab %}
{% guideTab "On a computer" %}
Type on your keyboard. <kbd>Backspace</kbd> takes back your last character, and <kbd>Enter</kbd> empties the line. <kbd>Escape</kbd> pauses, and so does leaving the window. A wide window has up to 4 lanes and holds up to 8 fragments at once.
{% endguideTab %}
{% endguideTabs %}

If [Skip punctuation](/settings/typing-test/#pref-skipPunctuation) is on, the start screen says that this game ignores it. Every fragment has to be typed exactly, and the setting still applies everywhere else.

### What Punctuation Storm saves and counts

Each mode keeps your highest score in it as its personal best. The fragments are the game's own, in English, and do not depend on your word list. A kept round counts as [every game's does](/guide/games/#what-a-kept-game-round-counts-toward): it adds nothing to your level or measured speed, and it counts toward missions that ask for rounds of Punctuation Storm.
