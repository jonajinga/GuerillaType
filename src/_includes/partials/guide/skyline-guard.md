## Skyline Guard

[Skyline Guard](/practice/guard/) sends words falling toward six towers in a river city, and you type one to shoot it down. It trains you to choose the most urgent word on the screen and type it cleanly under pressure.

{% guideTabs "Device" %}
{% guideTab "On a phone" %}
{% guideShot "game-skyline", "phone", "The Skyline Guard start screen on a phone: a Games link, the title with a pin button, a speaker button, and an information button, two pictures side by side, a gorilla at a launcher named Classic and a city named for its hour, each with an arrow that opens the others, and a wide Start button.", "The Skyline Guard start screen on a phone." %}
{% endguideTab %}
{% guideTab "On a computer" %}
{% guideShot "game-skyline", "computer", "The Skyline Guard start screen on a computer: a Games link, the title with a pin button, a speaker button, and an information button, two pictures side by side, a gorilla at a launcher named Classic and a city named for its hour, each with an arrow that opens the others, and a wide Start button.", "The Skyline Guard start screen on a computer." %}
{% endguideTab %}
{% endguideTabs %}

### What you do in Skyline Guard

Six towers stand along the river, and your gorilla sits at a launcher in the middle. The first letter you type picks the falling word that starts with it, and the launcher turns to it. No two words in the sky start with the same letter. The last letter fires, and the word breaks. What falls follows the length of the word: an ember, ice, green fire, or a stone.

A word that reaches a tower brings it down and breaks your combo. A word on its way to a tower already down has a dashed edge: it can do no more harm there, though letting it land still breaks your combo.

### How a round of Skyline Guard begins and ends

The first picture is the mode, and the second is the hour of the city: Dusk, Snow, Rain, or Dawn. Press either to choose another, then press **Start**. The hour is drawn by chance before each round until you choose one, and all four play the same. After the countdown the first wave falls. Classic ends when every tower is down. Sprint ends after 2 minutes. Pause, then **End round**, ends either one early.

### How Skyline Guard is scored

Each word scores 10 points a letter, times your combo: 1.5 from 5 words in a row, 2 from 10, and 3 from 20. A wrong key breaks the combo too.

The words come in waves. The first wave is 8 words, and each wave brings two more than the last. They fall faster with every wave, and get longer every two waves. How well you play changes none of this.

### The modes of Skyline Guard

| Mode | What happens |
|---|---|
{% for g in games %}{% if g.id == "skyline" %}{% for m in g.modes %}| {{ m.label }} | {{ m.line }} |
{% endfor %}{% endif %}{% endfor %}

### The keys in Skyline Guard

{% guideTabs "Device" %}
{% guideTab "On a phone" %}
Type on your phone's keyboard, or on the site's own typing keyboard if you turned it on under [Typing keyboard](/settings/keyboard/#pref-mobileKeyboard). A narrow screen holds up to 3 words in the sky at once. A wrong key is counted and not typed. The keyboard's Return key lets go of the word you picked so you can pick another. The Pause button at the start of the bar above the round pauses, and closing the keyboard pauses too.
{% endguideTab %}
{% guideTab "On a computer" %}
Type on your keyboard. A wrong key is counted and not typed. <kbd>Backspace</kbd> takes back your last letter, and <kbd>Enter</kbd> lets go of the word you picked so you can pick another. <kbd>Escape</kbd> pauses, and so does leaving the window. A wide window holds up to 5 words in the sky at once.
{% endguideTab %}
{% endguideTabs %}

### What Skyline Guard saves and counts

Each mode keeps your highest score in it as its personal best. For two days in December 2026 the game was Guard, a mode of Catch the Word. Bests set there are here: Guard at 2 minutes is Sprint, and Guard in Endless is Classic. Your missed words from tests come up as falling words. A kept round counts as [every game's does](/guide/games/#what-a-kept-game-round-counts-toward): it adds nothing to your level or measured speed, and it counts toward missions that ask for rounds of Skyline Guard.
