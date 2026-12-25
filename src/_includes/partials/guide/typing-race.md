## Typing Race

[Typing Race](/practice/race/) is a drive down a road that slides past at the speed you type, against a car that never slows. You finish the same text before it does. It trains you to hold a speed for a whole passage.

{% guideTabs "Device" %}
{% guideTab "On a phone" %}
{% guideShot "game-race", "phone", "The Typing Race start screen on a phone: a Games link, the title with a pin button, a speaker button, and an information button, two pictures side by side, a toad in a green car named 40 wpm and a road named for its place, each with an arrow that opens the others, and a wide Start button.", "The Typing Race start screen on a phone." %}
{% endguideTab %}
{% guideTab "On a computer" %}
{% guideShot "game-race", "computer", "The Typing Race start screen on a computer: a Games link, the title with a pin button, a speaker button, and an information button, two pictures side by side, a toad in a green car named 40 wpm and a road named for its place, each with an arrow that opens the others, and a wide Start button.", "The Typing Race start screen on a computer." %}
{% endguideTab %}
{% endguideTabs %}

### What you do in Typing Race

You and the other driver type the same text, 30 words from your word list. Your own gorilla drives the red car, in what it wears, and moves with every right key. A word you leave wrong takes it back by that word, until you put it right. A toad drives the other at 40 wpm, a boar at 60, a wolf at 80, and a fox at 100. Each types at exactly its speed, counting five characters as a word, as every speed on the site does, and never makes a mistake. A strip along the top shows the whole road and both cars. On a computer the text is two lines, the one you are typing and the next. On a phone it is three, with yours in the middle.

The road is a coast, a pass, a desert, a city, or snow. One is drawn by chance. To choose, press its picture on the start screen, and press another.

### How a round of Typing Race begins and ends

The picture beside the place is the car you race. Press it to choose another speed, then press **Start**. After the countdown the other car starts, and you type. The race ends when you reach the last letter, and whoever is ahead then has won. If the other car gets there first, you still type to the end; the race also ends if you type nothing for 15 seconds after that. Pause, then **End round**, ends it early.

### How Typing Race is scored

Your score is your speed over the whole race, so the time before your first key counts against you. The last screen shows it exactly, and your best is kept in whole wpm. A photograph shows the finish, and a drawing shows your place and the other car's through the race, and how far apart you were at the end. Only a win sets a best. A lost race sets none, but it is still saved when it had enough right keys.

### The modes of Typing Race

| Mode | What happens |
|---|---|
{% for g in games %}{% if g.id == "race" %}{% for m in g.modes %}| {{ m.label }} | {{ m.line }} |
{% endfor %}{% endif %}{% endfor %}

**Your best** stays closed until you have won a race, and then you race yourself, in a silver car, at the speed of your fastest win in any mode. Each win there can raise it, so there is always one race you have not yet won.

{% if site.accounts.enabled %}### The record in Typing Race

**The record** gives you a quote that someone has typed for the [leaderboards](/leaderboards/), with its capitals and marks. The other car, a gold one, is the fastest run posted on that quote, played back key for key, so it speeds up, slips, and goes back where that person did. It is marked Recording, with the codename and speed of whoever typed it, or yours if the record is your own.

The race is practice. Your run is not posted, and a win sets your best for The record alone. Another quote comes next time, while there is one. If no quote has a run, the text is the day's Daily or a test of 50 words that someone has posted. If nothing has a record to race, the page says so and chooses **Your best** for you, or the toad at 40 wpm if you have not won a race yet.

You need no account to race it. A person who has blocked you, or whom you have blocked, is passed over while you are signed in. To keep your own runs out of it, turn off [Post my runs to the boards](/you/account/#post-runs), or, for people who are not signed in, **Let visitors race my recordings** in Settings, under Privacy.

{% endif %}### The keys in Typing Race

{% guideTabs "Device" %}
{% guideTab "On a phone" %}
Type on your phone's keyboard, or on the site's own typing keyboard if you turned it on under [Typing keyboard](/settings/keyboard/#pref-mobileKeyboard). Three lines of the text stand above the keyboard, or fewer when the screen is short. You type and correct as in a test, by your own [settings for mistakes](/guide/mistakes/). The Pause button at the start of the bar above the race pauses, and closing the keyboard pauses too.
{% endguideTab %}
{% guideTab "On a computer" %}
Type on your keyboard. You type and correct as in a test, by your own [settings for mistakes](/guide/mistakes/). <kbd>Enter</kbd> does nothing here. <kbd>Escape</kbd> pauses, and so does leaving the window.
{% endguideTab %}
{% endguideTabs %}

### What Typing Race saves and counts

A mode's best is the speed of your fastest win over that car, shown in your speed unit. [Stats](/stats/) also lists your wins in each mode. The words come from your word list's language, and your missed words from tests do not come up. A kept round counts as [every game's does](/guide/games/#what-a-kept-game-round-counts-toward): it adds nothing to your level or measured speed, and it counts toward missions that ask for rounds of Typing Race.
