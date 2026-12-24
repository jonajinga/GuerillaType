## Boss Battle

[Boss Battle](/practice/boss/) sends five bosses at you in a row, each with a rule of its own. You type words to hit them, and when one winds up to strike you choose: guard, or finish your word. It trains you to stay accurate with a clock running, to keep an even rhythm, and to judge how long a word will take.

{% guideTabs "Device" %}
{% guideTab "On a phone" %}
{% guideShot "game-boss", "phone", "The Boss Battle start screen on a phone: a Games link, the title with a pin button, a sound button and an information button, a line that says how to play, a picture of a great horned serpent before a gorilla, named Battle, with an arrow that opens the other mode, a Pace of 40 wpm with a minus and a plus, and a wide Start button.", "The Boss Battle start screen on a phone." %}
{% endguideTab %}
{% guideTab "On a computer" %}
{% guideShot "game-boss", "computer", "The Boss Battle start screen on a computer: a Games link, the title with a pin button, a sound button and an information button, a line that says how to play, a picture of a great horned serpent before a gorilla, named Battle, with an arrow that opens the other mode, a Pace of 40 wpm with a minus and a plus, and a wide Start button.", "The Boss Battle start screen on a computer." %}
{% endguideTab %}
{% endguideTabs %}

### What you do in Boss Battle

The boss stands above a row of words. The large word in the middle is yours. Type it and it hits the boss, harder for a longer word. The small word at its right comes next.

The bar over the row shows when the boss will strike. Near its end the boss winds up, and two things appear: a guard word at the left, and a line under your own word that shrinks.

- **Counter.** Finish your word while any of its line is left. The strike is stopped, and the word hits three times as hard.
- **Guard.** Type the guard word before the bar is full. The strike is stopped, and for two seconds the boss is stunned and every hit is worth half as much again.
- **Neither.** The boss strikes, and you lose a heart.

The first key you press makes the choice, since the guard word never starts with a letter you still have to type. As a rule, counter with three letters left or fewer, and guard with more.

### The five bosses

| Boss | Its rule |
|---|---|
| The Typo | Every wrong key gives it back some health. |
| The Slow Key | It strikes if you pause. The ring beside your word shows how long it will wait. |
| The Stuck Shift | Its words have capitals. On a computer, some are all capitals. |
| The Backspace | Its jaw opens as you type and then snaps shut, and takes the last two letters of a word you have been slow over. |
| The Deadline | Sentences in place of single words, under one long bar. A guard or a counter pushes the bar back. |

The Deadline always comes last. Once you have won a round, the other four come in a new order each time.

### How a round of Boss Battle begins and ends

In Battle, set the **Pace** near your own speed: it sets how long you have for everything in the round. Then press **Start**. The round is won when The Deadline falls. It is lost when you have no hearts left: you have 3, and each strike takes one. Pause, then **End round**, ends it early.

### How Boss Battle is scored

A hit is worth more with a combo: each word typed without a mistake adds a tenth, up to double. A wrong key or a strike breaks the combo. Your score is 10 points for each point of health you take, 250 for each counter and 50 for each guard. A win adds 500 for each heart left, and 20 for each second under 3 minutes. All of it is weighed by the pace: at 80 wpm a round is worth twice what the same round is worth at 40. A win at a pace offers the next one up.

### The modes of Boss Battle

| Mode | What happens |
|---|---|
{% for g in games %}{% if g.id == "boss" %}{% for m in g.modes %}| {{ m.label }} | {{ m.line }} |
{% endfor %}{% endif %}{% endfor %}

### Boss Battle, one at a time

One at a time is the same five bosses with no clock and no hearts. It suits anyone who would rather not race a bar, and it can be played by ear: a screen reader hears each word, its capitals, and both choices at a wind-up.

Every third word or so the boss winds up, and waits. Finish your word without a wrong key to counter. With a wrong key in it, the word does nothing. The guard word is the safe choice, and makes the next hit stronger. The Slow Key waits like the rest, and The Backspace takes two letters only when you press a wrong key. The round ends when the fifth boss falls, and it keeps a personal best of its own.

### The keys in Boss Battle

{% guideTabs "Device" %}
{% guideTab "On a phone" %}
Type on your phone's keyboard, or on the site's own typing keyboard if you turned it on under [Typing keyboard](/settings/keyboard/#pref-mobileKeyboard). A wrong key is counted and not typed, and it breaks your combo. The keyboard's Return key clears what you typed of a word, your own or the guard word, and the bar keeps filling. The Pause button at the start of the bar above the round pauses, and closing the keyboard pauses too.
{% endguideTab %}
{% guideTab "On a computer" %}
Type on your keyboard. A wrong key is counted and not typed, and it breaks your combo. <kbd>Backspace</kbd> takes back your last letter, and <kbd>Enter</kbd> clears what you typed of a word, your own or the guard word, and the bar keeps filling. <kbd>Escape</kbd> pauses, and so does leaving the window.
{% endguideTab %}
{% endguideTabs %}

### What Boss Battle saves and counts

Each mode keeps your highest score in it as its personal best, and [Stats](/stats/) lists your wins in each mode. Your bests from Normal and Hard, the modes Boss Battle had before, are kept there under Retired. Your missed words from tests come up as the bosses' words. A kept round counts as [every game's does](/guide/games/#what-a-kept-game-round-counts-toward): it adds nothing to your level or measured speed, and it counts toward missions that ask for rounds of Boss Battle.
