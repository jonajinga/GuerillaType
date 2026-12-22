## Star Shooter

[Star Shooter](/practice/star-shooter/) sends words drifting in from every side as asteroids, and you type one to shoot it down before it hits your ship. It trains you to find a word anywhere on the screen and type it without looking away.

{% guideTabs "Device" %}
{% guideTab "On a phone" %}
{% guideShot "game-stars", "phone", "The Star Shooter start screen on a phone: a Games link, the title with a pin button and an information button, three mode tabs named Classic, Sprint, and Survival with Classic chosen, and a wide Start button.", "The Star Shooter start screen on a phone." %}
{% endguideTab %}
{% guideTab "On a computer" %}
{% guideShot "game-stars", "computer", "The Star Shooter start screen on a computer: a Games link, the title with a pin button and an information button, three mode tabs named Classic, Sprint, and Survival with Classic chosen, and a wide Start button.", "The Star Shooter start screen on a computer." %}
{% endguideTab %}
{% endguideTabs %}

### What you do in Star Shooter

Your ship sits in the middle, and each asteroid carries a word. The first letter you type picks the asteroid whose word starts with it, and your ship turns to it. No two asteroids on screen start with the same letter. Each right key fires a shot, and the last letter destroys the asteroid.

A word of 7 letters or more is a big asteroid. Destroyed, it usually splits into two smaller ones that each carry part of the word.

### How a round of Star Shooter begins and ends

Choose a mode and press **Start**. After the countdown the asteroids come. In Classic and Survival you have 3 lives, an asteroid that reaches your ship costs one, and the round ends with the third. In Sprint it ends when 60 seconds are up. Pause, then **End round**, ends it early.

### How Star Shooter is scored

Each asteroid scores 10 points a letter, times your combo: 1.5 from 5 in a row, 2 from 10, and 3 from 20. A wrong key, or an asteroid that reaches your ship, breaks the combo.

Words get longer every 20 seconds, and asteroids come more often and move faster the longer you last. Survival builds one and a half times as fast as Classic and Sprint.

### The modes of Star Shooter

| Mode | What happens |
|---|---|
{% for g in games %}{% if g.id == "stars" %}{% for m in g.modes %}| {{ m.label }} | {{ m.line }} |
{% endfor %}{% endif %}{% endfor %}

In Survival, every eighth asteroid destroyed brings a power-up with a dashed outline. **shield** takes the next hit for you, though the hit still breaks your combo. **slow** moves the asteroids at half speed for 6 seconds. Letting a power-up pass costs nothing.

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
