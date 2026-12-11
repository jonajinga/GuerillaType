<h2 id="typing-games">Games</h2>

The [games page](/games/) holds the site's typing games, under Play in the menu. The newest game is at the top, large, with **Play** and your best in it, and every other game has a tile with your best in any of its modes. Under each game are its modes, each with your personal best in it: press one to play it.

{% guideTabs "Device" %}
{% guideTab "On a phone" %}
{% guideShot "games", "phone", "The games page on a phone: a Play a random game button and a card for each game with its modes.", "The games page on a phone." %}
{% endguideTab %}
{% guideTab "On a computer" %}
{% guideShot "games", "computer", "The games page on a computer: a Play a random game button and a grid of cards, one for each game with its modes.", "The games page on a computer." %}
{% endguideTab %}
{% endguideTabs %}

Press **Play a random game** if you cannot choose. On a game's own page, each mode's tab shows your best in it, and the information button opens the first paragraph of how to play, which is told in full below.

<details class="article-more"><summary>How the games count</summary>

In every game but Typing Golf a wrong key is counted and not typed, so there is nothing to delete; in Typing Golf it stays until you delete it, and that is the game. Accuracy is your right keys out of all your keys, and speed counts the time from a word's first letter to its last (in Typing Race, the whole race).

Press <kbd>Escape</kbd> or Pause to stop; leaving the page or closing your phone's keyboard pauses too. On a phone the game fills the screen above the keyboard, and the site's own typing keyboard works in the games when it is turned on (Settings, Keyboard).

A round with fewer than 10 right keys is not kept. Games keep their own personal bests and achievements, and add nothing to your level or XP. Stats, under Games, shows each game and mode: your best score, the rounds you kept, your wins and when you last played.{% if site.accounts.enabled %} Signed in, a round also posts itself to the game's board when it ends: see [Game boards](#game-boards).{% endif %}

Catch the Word, Typing Race, Boss Battle, Star Shooter, and Skyline Guard use the common words of your word list's language, so with Spanish 5k chosen the words are Spanish. A list that is not a language's, such as code or numbers, means English, and so does a language whose list has too few words of the lengths a game needs{% if held.rtl %}, or one written right to left{% endif %}; the game's start screen says when that happens. In these games a plain letter types its accented form, so `e` types `é`, and the accented key works too. Punctuation Storm has its own fragments, Typing Golf plays proverbs and quotes from the library, and Ciphers decodes proverbs and short lines of its own; all three are in English.

</details>

{# How to play each game, which its start screen links to with the
    information button (partials/game-shell.njk, the quiet sweep): a
    closed section under the game's heading (details.article-more,
    components/toc.css), which a link to the heading opens. Its why, its
    modes and its rules, from src/_data/games.js. Typing Race's modes
    are its ghosts' speeds, which its rules give. -#}
{%- for g in games %}
### {{ g.title }}

<details class="article-more"><summary>How to play</summary>

{{ g.hook }} {{ g.why }}
{% if g.modes[0].ghost %}
- **Modes:** {% for m in g.modes %}{{ m.label }}{% if loop.revindex == 2 %}, and {% elif not loop.last %}, {% endif %}{% endfor %}.
{%- else %}{% for m in g.modes %}
- **{{ m.label }}:** {{ m.line }}{% endfor %}{% endif %}{% for h in g.howto %}
- {{ h | safe }}{% endfor %}

</details>

{% endfor %}
### Why games

The practice page is for deliberate work. When that starts to feel like a chore, the games give your fingers the same work in another form. Each one leans on something a test can let you avoid, named under How to play for each game above. Catch the Word, Boss Battle, Star Shooter, and Skyline Guard bring back the words you have missed in tests. Every game works on a phone, with the phone's keyboard or the site's own typing keyboard, and pauses when you leave it.

If you have an idea for a game you would play, [pitch it through the contact form](/contact/?about=game). Tell me how one round goes, why it is fun, and what habit it builds.
