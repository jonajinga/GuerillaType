## Ciphers

[Ciphers](/practice/ciphers/) hands you a short sentence in cipher, an intercepted dispatch, and you decode it by typing its plain letters. It trains you to keep typing while you think, and to see a word from a few of its letters.

{% guideTabs "Device" %}
{% guideTab "On a phone" %}
{% guideShot "game-ciphers", "phone", "The Ciphers start screen on a phone: a Games link, the title with a pin button, a speaker button, and an information button, a picture of a brass machine whose drums turn four cipher letters into the word this, named Classic, with an arrow that opens the other modes, and a wide Start button.", "The Ciphers start screen on a phone." %}
{% endguideTab %}
{% guideTab "On a computer" %}
{% guideShot "game-ciphers", "computer", "The Ciphers start screen on a computer: a Games link, the title with a pin button, a speaker button, and an information button, a picture of a brass machine whose drums turn four cipher letters into the word this, named Classic, with an arrow that opens the other modes, and a wide Start button.", "The Ciphers start screen on a computer." %}
{% endguideTab %}
{% endguideTabs %}

### What you do in Ciphers

A dispatch is a short sentence, a proverb or a line of the game's own, in a cipher: each letter stands for another, and the same cipher letter always stands for the same plain letter. Each cipher letter is shown small, under the place its plain letter goes. Some letters are given at the start.

Type the sentence from its start, its letters and its spaces. Punctuation is passed over, and capitals do not matter. Type the right letter where one is still hidden, and it shows in every place that cipher letter stands. A machine under the sentence has a drum for each cipher letter, and a drum turns to its plain letter when you find it. Each dispatch you decode lights a beacon outside the window.

### How a round of Ciphers begins and ends

Press the picture to choose a mode, and then press **Start**. After the countdown the first dispatch appears. A dispatch is done on its last letter, and a short pause follows before the next one. Classic ends after the fifth dispatch, and Daily after its one. Sprint ends 60 seconds after it begins, and the clock runs on through the pause between two dispatches. Pause, then **End round**, ends a round early.

### How Ciphers is scored

A wrong key costs 5 points and nothing moves. Each right key scores 10 points, and each letter you decode yourself scores 25 more. In Classic and Daily a dispatch also scores up to 100 points for speed, 2 fewer for each second it takes. A hidden letter shown with **Enter** scores nothing.

### The modes of Ciphers

| Mode | What happens |
|---|---|
{% for g in games %}{% if g.id == "ciphers" %}{% for m in g.modes %}| {{ m.label }} | {{ m.line }} |
{% endfor %}{% endif %}{% endfor %}

Daily's dispatch changes at midnight UTC. Only your first round of each day's dispatch on a device counts toward your best, and playing it again is practice. A round you leave before the dispatch is decoded does not use up the day.

### The keys in Ciphers

{% guideTabs "Device" %}
{% guideTab "On a phone" %}
Type on your phone's keyboard, or on the site's own typing keyboard if you turned it on under [Typing keyboard](/settings/keyboard/#pref-mobileKeyboard). The keyboard's Return key shows the hidden letter at the cursor, for no points. The question mark reads the word at the cursor aloud, on any keyboard that has one. The Pause button at the start of the bar above the round pauses, and closing the keyboard pauses too.
{% endguideTab %}
{% guideTab "On a computer" %}
Type on your keyboard. <kbd>Enter</kbd> shows the hidden letter at the cursor, for no points, and <kbd>?</kbd> reads the word at the cursor aloud. <kbd>Backspace</kbd> does nothing, since a wrong key moves nothing. <kbd>Escape</kbd> pauses, and so does leaving the window.
{% endguideTab %}
{% endguideTabs %}

### What Ciphers saves and counts

Each mode keeps your highest score in it as its personal best. The sentences are in English, whatever your word list. A kept round counts as [every game's does](/guide/games/#what-a-kept-game-round-counts-toward): it adds nothing to your level or measured speed, and it counts toward missions that ask for rounds of Ciphers.
