## Catch the Word

[Catch the Word](/practice/game/) drops words from the top of the screen, and you type each one before it lands. It trains you to react to a word you did not expect.

{% guideTabs "Device" %}
{% guideTab "On a phone" %}
{% guideShot "game-catch", "phone", "The Catch the Word start screen on a phone: a Games link, the title with a pin button, a speaker button, and an information button, a picture of a crate heaped with fruit, named Classic, with an arrow that opens the other modes, a Length list, a Pace slider, and a wide Start button.", "The Catch the Word start screen on a phone." %}
{% endguideTab %}
{% guideTab "On a computer" %}
{% guideShot "game-catch", "computer", "The Catch the Word start screen on a computer: a Games link, the title with a pin button, a speaker button, and an information button, a picture of a crate heaped with fruit, named Classic, with an arrow that opens the other modes, a Length list, a Pace slider, and a wide Start button.", "The Catch the Word start screen on a computer." %}
{% endguideTab %}
{% endguideTabs %}

### What you do in Catch the Word

You are in an orchard, and each word hangs from the boughs with a fruit under it. The longer the word, the larger the fruit. Type the first letter of one and it is picked, and you finish it letter by letter, while your gorilla brings its cart beneath to catch the fruit. No two words on screen start with the same letter, so the first letter always picks one word. The word is caught the moment you type its last letter, and nothing needs pressing after it.

### How a round of Catch the Word begins and ends

Press the picture to choose a mode, and then press **Start**. A countdown of 3, 2, 1 runs, and then the words fall. The evening comes on as you play. In Classic and Defuse you have three lives, and a landed word costs one. Keep a life for 90 seconds and you have won. Sprint ends when 60 seconds are up. Pause, then **End round**, ends it early, and the round is scored as it stands.

### Choosing a pace and a length

**Pace**, in Classic and Defuse, is the typing speed a round is made for. It starts near your own speed, and a win offers you the next pace. It never changes during a round, however the round is going. Classic brings one word at a time for the first 20 seconds, and then builds with time alone.

**Length** chooses between a round with an end and **Endless**, which has no pace and no end. Endless is the game as it was until December 22, 2026, so a best from before that day is an Endless best. Sprint has one length. The page remembers the length you chose.

### How Catch the Word is scored

Each word scores 10 points a letter, times your combo. The combo grows with each word you catch in a row: it is 1.5 from 5 words, 2 from 10, and 3 from 20. A wrong key, or a word that lands, breaks it. In a mode with a pace, a point is worth more at a harder pace.

In Classic and Sprint, every eighth catch brings a bonus word in a box. **freeze** stops the words for 5 seconds. **clear** catches every word on screen for half its points. Letting a bonus word fall costs nothing.

In Classic and Sprint, words get longer every 20 seconds, and come faster and fall faster the longer you last. In Sprint the next word also comes the moment you catch one, so there is always something to type. In Defuse the words get longer as the round goes on, and the bars get shorter. A word defused with part of its bar left scores up to half again.

### The modes of Catch the Word

| Mode | What happens |
|---|---|
{% for g in games %}{% if g.id == "catch" %}{% for m in g.modes %}| {{ m.label }} | {{ m.line }} |
{% endfor %}{% endif %}{% endfor %}

### The keys in Catch the Word

{% guideTabs "Device" %}
{% guideTab "On a phone" %}
Type on your phone's keyboard, or on the site's own typing keyboard if you turned it on under [Typing keyboard](/settings/keyboard/#pref-mobileKeyboard). The round fills the screen above the keyboard, and up to 5 words fall at once, or 3 in Sprint and Endless. A wrong key is counted and not typed. The keyboard's Return key lets go of the word you picked, so you can pick another. The Pause button at the start of the bar above the round pauses, and closing the keyboard pauses too.
{% endguideTab %}
{% guideTab "On a computer" %}
Type on your keyboard. A wrong key is counted and not typed. <kbd>Backspace</kbd> takes back your last letter, and <kbd>Enter</kbd> lets go of the word you picked so you can pick another. <kbd>Escape</kbd> pauses, and so does leaving the window. A wide window holds up to 8 words at once.
{% endguideTab %}
{% endguideTabs %}

### What Catch the Word saves and counts

Each mode keeps your highest score in it as its personal best, one for each length, and the modes with a pace keep the highest pace you have won at. Your missed words from tests come up in the falling words, so the game works on what you got wrong. A kept round counts as [every game's does](/guide/games/#what-a-kept-game-round-counts-toward): it adds nothing to your level or measured speed, and it counts toward missions that ask for rounds of Catch the Word.
