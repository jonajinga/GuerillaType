<h2 id="typing-games">Games</h2>

The [games page](/games/) holds the site's {{ games.length }} typing games, under {% if site.accounts.enabled %}Compete{% else %}Play{% endif %} in the menu. Each game has a tile that opens it, with your best on it. Press **Play a random game** if you cannot choose.

### The games and their modes

{% set modeRows = [] %}{% for g in games %}{% set modeRows = (modeRows.push([g.title, g.modes.length]), modeRows) %}{% endfor %}
{% guideChart "Modes in each game", modeRows, "modes", "Game" %}

| Game | What you do | Modes |
|---|---|---|
{% for g in games %}| [{{ g.title }}](/guide/{{ g.title | slugify }}/) | {{ g.goal }} | {% for m in g.modes %}{{ m.label }}{% if loop.last %}{% elif loop.revindex == 2 %}{% if loop.length > 2 %},{% endif %} and {% else %}, {% endif %}{% endfor %} |
{% endfor %}

### Using the games page

{% guideTabs "Device" %}
{% guideTab "On a phone" %}
{% guideShot "games", "phone", "The games page on a phone: a Play a random game button and a tile for each game with a picture of its play and its name, two to a row.", "The games page on a phone." %}
{% endguideTab %}
{% guideTab "On a computer" %}
{% guideShot "games", "computer", "The games page on a computer: a Play a random game button and a tile for each game with a picture of its play and its name, four to a row.", "The games page on a computer." %}
{% endguideTab %}
{% endguideTabs %}

Press a tile to open its game. Point at a tile, or on a phone bring it to the middle of the screen, and it plays a few seconds of the game without sound. With [Motion](/settings/accessibility/#pref-motion) off, it stays a picture. The game's first screen has its modes as tabs, each with your best in it. The tile shows **Best** and your highest score in any mode, once you have one. [Search](/guide/search/) finds a mode by its name, such as "Ciphers, Sprint". **Play a random game** opens one of the games at random.{% if site.accounts.enabled %} Signed in, a tile also shows your best place on the game's boards: see [Game boards](/guide/game-boards/).{% endif %}

### How a game round runs

1. Open a game and choose its mode.
2. Press **Start**. A countdown of 3, 2, 1 runs, and then the round begins.
3. Type. The bar above the round shows your score, your lives or time, and your **Best**.
4. When the round ends, the last screen shows your score, your accuracy, and your speed, with a few numbers of the round. Press **Play again** for another round, **Change mode** to choose another, or **All games**. Under the buttons is one thing to try next, and a small chart of your speed from start to end, with a dot where you lost a life, a heart, or a city. The last screen ignores your keys for a moment, so a key you were still typing cannot start a new round.

A round pauses when you press <kbd>Escape</kbd> or the Pause button, when you leave the page, and when you close a phone's keyboard. The pause menu has **Resume**, which counts down from 3, **Restart**, and **End round**. <kbd>Tab</kbd>, then <kbd>Enter</kbd>, starts the round again. While a round is up the page cannot scroll or be pinched, so nothing moves under you.

{% if site.gameSounds %}The games make sounds of their own: a hit, a word destroyed, a life lost, a win. They start on, at a low volume, and begin with the first key you type in a round. The speaker button on the start screen, and **Game sounds** in the pause menu, turn them off and on. [Game volume](/settings/sound/#pref-gameSoundVolume) sets how loud they are.

Some of the games have music as well. It begins softly, a pulse joins when danger is near, and it is fuller at the last. The speaker button turns it off and on with the sounds, and [**Game music**](/settings/sound/#pref-gameMusic) turns it off alone. It gives way to a background sound.{% endif %}

{% guideTabs "Device" %}
{% guideTab "On a phone" %}
The round fills the screen above the keyboard. Type on [the site's own keyboard](/guide/physical-keyboard-on-a-phone/#typing-keyboard), which comes up with the round. Close, above its keys, brings your phone's own. Fewer words, asteroids, or fragments are on screen at once than on a computer.
{% endguideTab %}
{% guideTab "On a computer" %}
The round sits under the site's header, and you type on your keyboard. <kbd>Escape</kbd> pauses and resumes. You can type on the site's drawn keys here too: choose Always the site's under [Typing keyboard](/settings/keyboard/#pref-mobileKeyboard).
{% endguideTab %}
{% endguideTabs %}

### Wrong keys, accuracy, and speed in games

Every wrong key is counted. In the games with running text, Typing Race, Fireworks, Star by Star, World by World, Off the Earth, and Coming to Light, you type and correct as in a test, by your own [settings for mistakes](/guide/mistakes/). In the other games the cursor waits at a wrong key until you type the right one, and <kbd>Backspace</kbd> after a wrong key takes out that key, never a right letter. A capital you see is typed as a capital, unless [Ignore capitalization](/settings/typing-test/#pref-ignoreCapitalization) is on; Ciphers takes a letter in either case.{% if site.accounts.enabled %} A round it helped goes on no board, and in a round with other people capitals always count.{% endif %} Accuracy is your right keys out of all your keys. Speed is your right keys over the time of the whole round, five keys to a word (in running text, the letters of your right words, as in a test), so the time you wait for the next word counts too. In Star by Star, World by World, and Coming to Light the time ends with the story's last key. The countdown, any pause, and the rests in an endless Fireworks show do not.

### What a kept game round counts toward

A round with fewer than 10 right keys is not kept, and the last screen says so. A kept round counts like this.

| Where | Does a kept round count? |
|---|---|
| A game's personal best and [Stats](/stats/), under Games | Yes: your best score, rounds, wins, and last play for each mode |
| Your [daily goal](/settings/after-a-run/#pref-dailyGoal) | Yes: its minutes, words, and rounds |
| Your [missions](/guide/missions/) | Yes: missions can ask for rounds, minutes, or runs, and for rounds of one game by name |
| Achievements | Yes: the games have their own |
| Your [service](/guide/service/) | Yes: every round's typing earns service points, kept or not |
| Your level and measured speed | No: games add nothing to either |
| Your streak | No: a day of games alone is not a day with a run |
| GuerillaCoin | Only through missions and Service milestones: a game pays nothing for each round |

### Which language the game words are in

Catch the Word, Typing Race, Boss Battle, Star Shooter, Skyline Guard, and Keep the Fire use the common words of your [word list's](/guide/word-lists/) language, so with Spanish 5k chosen the words are Spanish. A list that is not a language's, such as code or numbers, means English, and so does a language whose list has too few words of the lengths a game needs{% if held.rtl %}, or one written right to left{% endif %}. The game's start screen says when that happens. In these games a plain letter types its accented form, so `e` types `é`, and the accented key works too.

Punctuation Storm has its own fragments, Typing Golf plays proverbs and quotes, Ciphers decodes proverbs and short lines of its own, Fireworks has its own sentences, and Star by Star, World by World, Off the Earth, and Coming to Light have their stories. All eight are in English, and so are the Elder's phrases in Keep the Fire.
