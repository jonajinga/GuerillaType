## Boss Battle

[Boss Battle](/practice/boss/) sends five bosses at you in a row, each tougher than the last, and you type their words before they strike. It trains you to stay accurate with a clock running.

{% guideTabs "Device" %}
{% guideTab "On a phone" %}
{% guideShot "game-boss", "phone", "The Boss Battle start screen on a phone: a Games link, the title with a pin button, a speaker button, and an information button, two mode tabs named Normal and Hard with Normal chosen, and a wide Start button.", "The Boss Battle start screen on a phone." %}
{% endguideTab %}
{% guideTab "On a computer" %}
{% guideShot "game-boss", "computer", "The Boss Battle start screen on a computer: a Games link, the title with a pin button, a speaker button, and an information button, two mode tabs named Normal and Hard with Normal chosen, and a wide Start button.", "The Boss Battle start screen on a computer." %}
{% endguideTab %}
{% endguideTabs %}

### What you do in Boss Battle

Each boss shows a word and a bar that fills. Type the word before the bar is full and you hit the boss. The five bosses are The Typo, The Slow Key, The Stuck Shift, The Backspace, and The Deadline. Each has more health, longer words, and a shorter bar than the last.

### How a round of Boss Battle begins and ends

Choose a mode and press **Start**. After the countdown the first boss shows its word. A boss you defeat gives you a short break before the next one. The round is won when The Deadline falls. It is lost when you have no hearts left: you have 3, and each time a bar fills the boss strikes and takes one. Pause, then **End round**, ends it early.

### How Boss Battle is scored

A hit does one point of damage for each letter, and more with a combo: each word already in your combo adds a tenth, up to a doubling at 10 words. A wrong key, or a strike, breaks the combo. Your score is 10 points for each point of damage. A win adds 500 for each heart left, and 10 for each second under 3 minutes.

### The modes of Boss Battle

| Mode | What happens |
|---|---|
{% for g in games %}{% if g.id == "boss" %}{% for m in g.modes %}| {{ m.label }} | {{ m.line }} |
{% endfor %}{% endif %}{% endfor %}

### The keys in Boss Battle

{% guideTabs "Device" %}
{% guideTab "On a phone" %}
Type on your phone's keyboard, or on the site's own typing keyboard if you turned it on under [Typing keyboard](/settings/keyboard/#pref-mobileKeyboard). A wrong key is counted and not typed, and it breaks your combo. The keyboard's Return key clears what you typed of the word, and the bar keeps filling. The Pause button at the start of the bar above the round pauses, and closing the keyboard pauses too.
{% endguideTab %}
{% guideTab "On a computer" %}
Type on your keyboard. A wrong key is counted and not typed, and it breaks your combo. <kbd>Backspace</kbd> takes back your last letter, and <kbd>Enter</kbd> clears what you typed of the word, and the bar keeps filling. <kbd>Escape</kbd> pauses, and so does leaving the window.
{% endguideTab %}
{% endguideTabs %}

### What Boss Battle saves and counts

Each mode keeps your highest score in it as its personal best, and [Stats](/stats/) lists your wins in each mode. Your missed words from tests come up as the bosses' words. A kept round counts as [every game's does](/guide/games/#what-a-kept-game-round-counts-toward): it adds nothing to your level or measured speed, and it counts toward missions that ask for rounds of Boss Battle.
