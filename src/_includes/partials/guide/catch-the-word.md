## Catch the Word

[Catch the Word](/practice/game/) drops words from the top of the screen, and you type each one before it lands. It trains you to react to a word you did not expect.

{% guideTabs "Device" %}
{% guideTab "On a phone" %}
{% guideShot "game-catch", "phone", "The Catch the Word start screen on a phone: a Games link, the title with a pin button and an information button, three mode tabs named Classic, Sprint, and Defuse with Classic chosen, and a wide Start button.", "The Catch the Word start screen on a phone." %}
{% endguideTab %}
{% guideTab "On a computer" %}
{% guideShot "game-catch", "computer", "The Catch the Word start screen on a computer: a Games link, the title with a pin button and an information button, three mode tabs named Classic, Sprint, and Defuse with Classic chosen, and a wide Start button.", "The Catch the Word start screen on a computer." %}
{% endguideTab %}
{% endguideTabs %}

### What you do in Catch the Word

Words fall. Type the first letter of one and it is picked, and you finish it letter by letter. No two words on screen start with the same letter, so the first letter always picks one word. The word is caught the moment you type its last letter, and nothing needs pressing after it.

### How a round of Catch the Word begins and ends

Choose a mode and press **Start**. A countdown of 3, 2, 1 runs, and then the words fall. In Classic and Defuse the round ends when you have lost your third life, which a landed word costs. In Sprint it ends when 60 seconds are up. Pause, then **End round**, ends it early, and the round is scored as it stands.

### How Catch the Word is scored

Each word scores 10 points a letter, times your combo. The combo grows with each word you catch in a row: it is 1.5 from 5 words, 2 from 10, and 3 from 20. A wrong key, or a word that lands, breaks it.

In Classic and Sprint, every eighth catch brings a bonus word in a box. **freeze** stops the words for 5 seconds. **clear** catches every word on screen for half its points. Letting a bonus word fall costs nothing.

In Classic and Sprint, words get longer every 20 seconds, and come faster and fall faster the longer you last. In Defuse the words get longer as you defuse more of them, and each bar is shorter than the last. A word defused with part of its bar left scores up to half again.

### The modes of Catch the Word

| Mode | What happens |
|---|---|
{% for g in games %}{% if g.id == "catch" %}{% for m in g.modes %}| {{ m.label }} | {{ m.line }} |
{% endfor %}{% endif %}{% endfor %}

### The keys in Catch the Word

{% guideTabs "Device" %}
{% guideTab "On a phone" %}
Type on your phone's keyboard, or on the site's own typing keyboard if you turned it on under [Typing keyboard](/settings/keyboard/#pref-mobileKeyboard). The round fills the screen above the keyboard, and up to 3 words fall at once. A wrong key is counted and not typed. The keyboard's Return key lets go of the word you picked, so you can pick another. The Pause button at the start of the bar above the round pauses, and closing the keyboard pauses too.
{% endguideTab %}
{% guideTab "On a computer" %}
Type on your keyboard. A wrong key is counted and not typed. <kbd>Backspace</kbd> takes back your last letter, and <kbd>Enter</kbd> lets go of the word you picked so you can pick another. <kbd>Escape</kbd> pauses, and so does leaving the window. A wide window holds up to 8 words at once.
{% endguideTab %}
{% endguideTabs %}

### What Catch the Word saves and counts

Each mode keeps your highest score in it as its personal best. Your missed words from tests come up in the falling words, so the game works on what you got wrong. A kept round counts as [every game's does](/guide/games/#what-a-kept-game-round-counts-toward): it adds nothing to your level or measured speed, and it counts toward missions that ask for rounds of Catch the Word.
