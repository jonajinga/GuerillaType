## Typing Race

[Typing Race](/practice/race/) pits you against a ghost that types at a speed you choose, and you finish the same text before it does. It trains you to hold a speed for a whole passage.

{% guideTabs "Device" %}
{% guideTab "On a phone" %}
{% guideShot "game-race", "phone", "The Typing Race start screen on a phone: a Games link, the title with a pin button, a speaker button, and an information button, five mode tabs named 40 wpm, 60 wpm, 80 wpm, 100 wpm, and Your best with 40 wpm chosen, and a wide Start button.", "The Typing Race start screen on a phone." %}
{% endguideTab %}
{% guideTab "On a computer" %}
{% guideShot "game-race", "computer", "The Typing Race start screen on a computer: a Games link, the title with a pin button, a speaker button, and an information button, five mode tabs named 40 wpm, 60 wpm, 80 wpm, 100 wpm, and Your best with 40 wpm chosen, and a wide Start button.", "The Typing Race start screen on a computer." %}
{% endguideTab %}
{% endguideTabs %}

### What you do in Typing Race

You and the ghost type the same 30 words, a car for each of you on its own lane. Your car moves with every right key. The ghost types at exactly its speed, counting five characters as a word, as every speed on the site does, and it never makes a mistake. On a computer the text runs along one line under your cursor. On a phone it is three lines, with the one you are typing in the middle and the next under it.

### How a round of Typing Race begins and ends

Choose a ghost and press **Start**. After the countdown the ghost starts, and you type. The race ends when you reach the last letter, which is a win, or when the ghost does, which is a loss. Pause, then **End round**, ends it early.

### How Typing Race is scored

Your score is your speed over the whole race, so the time before your first key counts against you. The last screen shows it exactly, and your best is kept in whole wpm. A drawing there shows your place and the ghost's through the race, and how far apart you were at the end. Only a win sets a best. A lost race sets none, but it is still saved when it had enough right keys.

### The modes of Typing Race

| Mode | What happens |
|---|---|
{% for g in games %}{% if g.id == "race" %}{% for m in g.modes %}| {{ m.label }} | {{ m.line }} |
{% endfor %}{% endif %}{% endfor %}

**Your best** stays closed until you have won a race, and then it races a ghost at the speed of your fastest win in any mode. Each win there can raise it, so there is always one race you have not yet won.

### The keys in Typing Race

{% guideTabs "Device" %}
{% guideTab "On a phone" %}
Type on your phone's keyboard, or on the site's own typing keyboard if you turned it on under [Typing keyboard](/settings/keyboard/#pref-mobileKeyboard). Three lines of the text stand above the keyboard, or one when the screen is short. A wrong key is counted and not typed: type the right one to go on. The Pause button at the start of the bar above the race pauses, and closing the keyboard pauses too.
{% endguideTab %}
{% guideTab "On a computer" %}
Type on your keyboard. A wrong key is counted and not typed: type the right one to go on. <kbd>Backspace</kbd> and <kbd>Enter</kbd> do nothing here, since your car never goes back. <kbd>Escape</kbd> pauses, and so does leaving the window.
{% endguideTab %}
{% endguideTabs %}

### What Typing Race saves and counts

A mode's best is the speed of your fastest win over that ghost, shown in your speed unit. [Stats](/stats/) also lists your wins in each mode. The words come from your word list's language, and your missed words from tests do not come up. A kept round counts as [every game's does](/guide/games/#what-a-kept-game-round-counts-toward): it adds nothing to your level or measured speed, and it counts toward missions that ask for rounds of Typing Race.
