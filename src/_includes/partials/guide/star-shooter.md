## Star Shooter

[Star Shooter](/practice/star-shooter/) sends words drifting in from every side as asteroids, and you type one to shoot it down before it hits your ship. It trains you to find a word anywhere on the screen and type it without looking away.

{% guideTabs "Device" %}
{% guideTab "On a phone" %}
{% guideShot "game-stars", "phone", "The Star Shooter start screen on a phone: a Games link, the title with a pin button, a speaker button, and an information button, two pictures side by side, a great asteroid named Classic and a ship named for its kind, each with an arrow that opens the others, and a wide Start button.", "The Star Shooter start screen on a phone." %}
{% endguideTab %}
{% guideTab "On a computer" %}
{% guideShot "game-stars", "computer", "The Star Shooter start screen on a computer: a Games link, the title with a pin button, a speaker button, and an information button, two pictures side by side, a great asteroid named Classic and a ship named for its kind, each with an arrow that opens the others, and a wide Start button.", "The Star Shooter start screen on a computer." %}
{% endguideTab %}
{% endguideTabs %}

### What you do in Star Shooter

Your ship sits in the middle, over a ringed planet, with your own gorilla at the controls. Each asteroid has a word on a plate beside it. The first letter you type picks the asteroid whose word starts with it, and your ship turns to it. No two asteroids on screen start with the same letter. Each right key fires a shot, and the last letter destroys the asteroid. What an asteroid is made of follows the length of its word: stone, ice, crystal, or iron.

A word of 7 letters or more is a big asteroid, with a glowing seam. Destroyed, it usually splits into two smaller ones that each carry part of the word.

### How a round of Star Shooter begins and ends

The first picture is the mode, and the second is your ship: Dart, Beetle, or Skiff. Press either to choose another, then press **Start**. The ship is drawn by chance before each round until you choose one. The three turn differently and play the same. After the countdown the asteroids come. In Classic you have 3 lives, the three parts of the ring round your ship. An asteroid that reaches your ship costs one, and the round ends with the third. In Sprint it ends when 60 seconds are up. Pause, then **End round**, ends it early.

### How Star Shooter is scored

Each asteroid scores 10 points a letter, times your combo: 1.5 from 5 in a row, 2 from 10, and 3 from 20. A wrong key, or an asteroid that reaches your ship, breaks the combo.

Words get longer every 20 seconds, and asteroids move faster the longer you last. In Classic they also come more often. In Sprint there are always three to shoot at: as soon as one is gone the next comes, so a faster typist is given more and scores more.

### The modes of Star Shooter

| Mode | What happens |
|---|---|
{% for g in games %}{% if g.id == "stars" %}{% for m in g.modes %}| {{ m.label }} | {{ m.line }} |
{% endfor %}{% endif %}{% endfor %}

Star Shooter once had a third mode, Survival. [Keep the Fire](/guide/keep-the-fire/) has taken its place, and an old link to Survival leads there. If you played it, your best is still in [Stats](/stats/), under Games, in the group named Retired.{% if site.accounts.enabled %} The scores on its [board](/leaderboards/games/?board=stars-survival) can still be read.{% endif %}

### The keys in Star Shooter

{% guideTabs "Device" %}
{% guideTab "On a phone" %}
Type on your phone's keyboard, or on the site's own typing keyboard if you turned it on under [Typing keyboard](/settings/keyboard/#pref-mobileKeyboard). A narrow screen holds up to 3 asteroids at once. A wrong key is counted and not typed. The keyboard's Return key lets go of the asteroid you picked so you can pick another. The Pause button at the start of the bar above the round pauses, and closing the keyboard pauses too.
{% endguideTab %}
{% guideTab "On a computer" %}
Type on your keyboard. A wrong key is counted and not typed. <kbd>Backspace</kbd> takes back your last letter, and <kbd>Enter</kbd> lets go of the asteroid you picked so you can pick another. <kbd>Escape</kbd> pauses, and so does leaving the window. A wide window holds up to 6 asteroids at once.
{% endguideTab %}
{% endguideTabs %}

### What Star Shooter saves and counts

Each mode keeps your highest score in it as its personal best. Your missed words from tests come up as asteroids. A kept round counts as [every game's does](/guide/games/#what-a-kept-game-round-counts-toward): it adds nothing to your level or measured speed, and it counts toward missions that ask for rounds of Star Shooter.
