## Fireworks

[Fireworks](/practice/fireworks/) puts a line of text under a night sky, and what you type lights it. It trains you to carry your speed across the gap between words, and to type each word cleanly. A show cannot be lost.

{% guideTabs "Device" %}
{% guideTab "On a phone" %}
{% guideShot "game-fireworks", "phone", "The Fireworks start screen on a phone: a Games link, the title with a pin button, a speaker button, and an information button, a line that says what to do, a row of two icons for Show and Endless with Show chosen and its name under the row, a list of places with Town square chosen, a control for the pace, and a wide Start button.", "The Fireworks start screen on a phone." %}
{% endguideTab %}
{% guideTab "On a computer" %}
{% guideShot "game-fireworks", "computer", "The Fireworks start screen on a computer: a Games link, the title with a pin button, a speaker button, and an information button, a line that says what to do, a row of two icons for Show and Endless with Show chosen and its name under the row, a list of places with Town square chosen, a control for the pace, and a wide Start button.", "The Fireworks start screen on a computer." %}
{% endguideTab %}
{% endguideTabs %}

### What you do in Fireworks

Type the line under the sky. A word typed with no wrong key launches a rocket on its last letter, and the word decides which.

| What you type | What goes up |
|---|---|
| A word of one to three letters | A piece on the ground, such as a fountain or a row of candles |
| A word of one letter | At times, that letter in the sky |
| A longer word | A shell in the sky, larger with each letter |
| A word with J, Q, X, or Z in it | That letter, drawn as a key |
| A word typed a third faster than the pace | A shell that turns |
| Three clean words in a row | A picture, such as a heart |
| Six clean words in a row | A shell or a piece that belongs to the place |
| A line with every word clean | A piece on the ground, and at every third such line your longest word in fire |

A shell you have not seen in this show comes before one you have. Set off ten rockets or more, and a figure in stars stands over the place.

You press the space between two words yourself, as in a test. You correct as in a test, too, by your own [settings for mistakes](/guide/mistakes/), but no further back than the word in hand. A word with a wrong key in it is a dud, even if you put it right: a pale puff, and no more. A wrong key in place of a space spoils no word.

### Hold a volley or set it off

A rocket that bursts while the last one still hangs joins it, and the bursts together are a volley. They stay in the sky and light the place below. The fuse under the sky shows how long you have for the next word to join.

A volley's points are held, not scored. Press <kbd>Enter</kbd>, or the **Set off** button, to set the volley off and score them, times a number that grows by 0.2 with each rocket, up to 3 at ten rockets. If the fuse runs out, or a wrong key comes first, you score a quarter of what you held and lose the rest. So waiting pays more and risks more.

### How a Fireworks show begins and ends

Choose **Show**, a place, and a pace, and press **Start**. A show is three acts of plain sentences and a finale, about 90 seconds. The acts run by the clock, so a faster typist is given more to type. After the last line, what you still hold is scored as it stands. The finale is ten seconds in which every right key is a rocket. Then the last fireworks go up by themselves, made from the words you typed, with your longest clean word written across the sky. They take about 20 seconds. Press <kbd>Enter</kbd>, or **See the score**, to go on at once. Pause, then **End round**, ends a show early.

### How Fireworks is scored

A letter in a clean word is worth 10 points. Clean words in a row light six fuses, and each fuse lit adds a quarter to what the next words are worth. The end of a sentence pays more when more of it was clean. A dud puts the fuses out.

### Pace in Fireworks

The pace is the typing speed a show is made for. A harder pace burns the fuse faster, and pays more for each rocket that joins a volley in time. A rocket on its own and the finale pay the same at any pace from 20 up, so the pace that pays best is close to your own speed. It starts there, and you set it before the show. Finish a show at its pace or faster, over the time there was text to type, and the last screen offers the next pace.

### The places of Fireworks

These are under **Place**: {% for g in games %}{% if g.id == "fireworks" %}{% set names = [] %}{% for v in g.places %}{% for p in v.list %}{% set names = (names.push(p.label), names) %}{% endfor %}{% endfor %}{{ names | join(", ") }}{% endif %}{% endfor %}. Each has sentences of its own. **Surprise me** picks another each time you press **Start**. The place changes nothing about the score.

### Endless in Fireworks

Endless has no last act and no finale. It goes on for as long as you keep a crowd.

1. Sixty people come to watch, and the hill holds a hundred. They drift home all the time, one each second. The number stands above the sky.
2. A clean word brings people, and a longer word brings more. Typing cleanly at about three quarters of the pace holds the crowd where it is. A dud brings nobody and sends a few home.
3. After each minute of typing you finish your line, what you hold is scored, and you rest for eight seconds. The first place is the one you chose. Then the show moves to another, at another hour or season, and the pace rises by 4 percent of the one you chose.
4. When nobody is left, the show is over. You can stop it before then: pause, then **End round**. A show you stop counts like any other.

The crowd is measured against your pace, so a show asks as much of a slow typist as of a fast one. The time on the last screen is your typing time, without the rests.

### The twelve shells

A shell is a burst with a shape of its own. Until you earn it, no word sends it. Once earned it is yours for good, and it comes often in your later shows.

| Shell | What earns it |
|---|---|
| Double ring | A volley of 4 |
| Willow | A volley of 8 |
| Palm | An act with no duds |
| Crown | Setting off at x2, which takes 5 rockets |
| Comet | A volley of half the words an act holds at your pace, and never fewer than 10 |
| Lantern | A show with no duds |
| Cross | Setting off at x3, which takes 10 rockets |
| Pinwheel | A finale with no wrong key |
| Star | Three shows with no duds |
| Flower | A show in three places |
| Moon | A show at three paces |
| Bell | Beating your best three shows running |

The last screen shows which are yours, which are new, and the nearest one left. None of them asks for a day or a streak of days. Endless flies the shells you have and earns none. **Watch it again**, beside them, plays the show back in under a minute without the text. An endless show is too long to play back.

### Fireworks with less motion, or by ear

When your device asks for less motion, nothing flies: each word lights one still shell that fades. No show flashes more than twice in a second, with or without less motion. A screen reader reads each line as it comes up, each volley you set off, and each one you lose.

### What Fireworks saves and counts

A show keeps your highest score as its personal best, whatever its place. A best you set when each place had its own still counts: the highest of them is the one you see. Endless keeps two bests, your longest show and your highest score, and one show can set either or both. Your shells are kept in your profile. The sentences are in English, whatever your word list. A kept show counts as [every game's round does](/guide/games/#what-a-kept-game-round-counts-toward): it adds nothing to your level or measured speed.
