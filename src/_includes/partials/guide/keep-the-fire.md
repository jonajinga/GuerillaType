## Keep the Fire

[Keep the Fire](/practice/keep-the-fire/) puts a campfire in the middle of a dark wood, and creatures come at it from every side, each with a word. Type a word to scatter its creature, and keep the fire burning until dawn. It trains you to choose the most urgent word, and to go on choosing for minutes at a time.

{% guideTabs "Device" %}
{% guideTab "On a phone" %}
{% guideShot "game-fire", "phone", "The Keep the Fire start screen on a phone: a Games link, the title with a pin button, a speaker button, and an information button, a line that says what to do, five picture keys for the ways to play with Short night chosen and its name beneath them, two pictures named Fire and Place, a control for the pace, and a wide Start button.", "The Keep the Fire start screen on a phone." %}
{% endguideTab %}
{% guideTab "On a computer" %}
{% guideShot "game-fire", "computer", "The Keep the Fire start screen on a computer: a Games link, the title with a pin button, a speaker button, and an information button, a line that says what to do, five picture keys for the ways to play with Short night chosen and its name beneath them, two pictures named Fire and Place, a control for the pace, and a wide Start button.", "The Keep the Fire start screen on a computer." %}
{% endguideTab %}
{% endguideTabs %}

### What you do in Keep the Fire

The first letter you type picks the creature whose word starts with it, and the last letter scatters it. No two creatures on the ground start with the same letter. A creature that reaches the fire takes a log. You begin with five logs, and with none left the fire is out.

| Creature | What it carries | What it does |
|---|---|---|
| Moth | 2 to 4 letters | Comes quickly, and takes one log |
| Beetle | 5 to 7 letters | Comes steadily, and takes one log |
| Boar | 8 to 10 letters | Comes slowly, and takes two logs |
| Fox | 4 to 6 letters | Comes quickly, and takes one log |
| Toad | 3 to 5 letters | Comes slowly, and takes one log |
| Hedgehog | 6 to 8 letters | Comes slowly, and takes one log |
| Wolf | 7 to 9 letters | Comes steadily, and takes two logs |
| Gnats | A bunch of single letters | One letter clears every gnat that carries it; a bunch takes one log |
| The Elder | A phrase of three words | Each word you finish pushes it back; it takes three logs |

The fox, the toad, the hedgehog, and the wolf come only in Tonight and The watch.

### The light and the flare in Keep the Fire

A ring of light surrounds the fire. Among the trees a creature is dim. Inside the ring it shows plainly and slows down.

The word **flare** stands in the corner with the number of flares you have. Type it to scatter everything in the light at once. The Elder is only pushed back. You begin each night with one flare.

### The cards between waves

Between waves the wood is quiet and three cards are offered. Type a card's word to take it. There is no hurry: the next wave waits until you choose.

| Card | What it does |
|---|---|
| wider | A larger ring of light, and what enters it stops for a moment |
| kindle | Two more logs, up to seven |
| ember | Every sixth word throws a second spark; taken again, every fifth, then every fourth |
| steady | Creatures in the light are slower still |
| focus | The creature you are typing stands still |
| sweep | A word of 7 letters or more clears the gnats; taken again, 6 |
| split | A clean word of 6 letters or more scatters the nearest moth too; taken again, 5 |
| bank | A log now, and one after each wave that costs you none |
| flare | One more flare |
| dare | The next wave is quicker, and worth double; offered once a night at most |

### How a night begins and ends

Choose a mode and press **Start**. The last wave of a night brings the Elder, and when it is over the sky pales and the night is won. If the last log goes, the night ends there. The watch has no last wave and no dawn: it ends when the last log goes. Pause, then **End round**, ends it early.

| Mode | What happens |
|---|---|
{% for g in games %}{% if g.id == "fire" %}{% for m in g.modes %}| {{ m.label }} | {{ m.line }} |
{% endfor %}{% endif %}{% endfor %}

**Tonight** is one night for each date, the same for everyone: six waves, the common English words, and two of the four other creatures, as the date decides. Only your first night of the date, played to its end, counts toward its personal best. It is always in the clearing.

**The watch** has no dawn and all four creatures. Each wave is harder than the last, the Elder comes in every fourth, the light draws in after the eighth, and kindle can be taken three times. Stop it from the pause menu and you keep your score. With The watch chosen, **Words** offers other lists: 5,000 or 10,000 common words, or the names of mammals or birds. Each list keeps its own personal best.
{% if site.accounts.enabled %}
Signed in, each has a board: Tonight's for the day, the watch's for the week, for watches on the common English words.
{% endif %}
Two pictures on the start screen, **Fire** and **Place**, show what is chosen. Press one to see the others: wood, copper, driftwood, or charcoal, and the clearing, an island in the river, the snow, or the summit. On the summit a night begins at day's end, cloud drifts below the rock, and what comes wears a paler coat. They are looks and change no rule, so a personal best means the same with any of them.

### The pace of a night

The pace is the typing speed a night is made for. A typist at that speed sees dawn in a little over half of nights, so a pace just under your own is a kinder night and one just over it is a hard one. The pace moves in steps of 5, and you set it before the night starts. Win at a pace, and the last screen offers the next. A night never gets harder or easier because of how you are doing.

### How Keep the Fire is scored

Each creature scores 10 points a letter, times your combo: 1.5 from 5 words in a row, 2 from 10, and 3 from 20. A wrong key, or a log lost, breaks the combo. The Elder is worth 500 points more. A harder pace pays more for everything.

### One at a time

**One at a time** has no clock and no pace. One creature comes to the edge of the light and waits for you. Nothing is lost, and the night keeps its waves, its Elder, and those of its cards that still help. It has a personal best of its own. A screen reader says each new word, the letters of each bunch of gnats, and each card with what it does, so this mode can be played by ear.

### The keys in Keep the Fire

{% guideTabs "Device" %}
{% guideTab "On a phone" %}
Type on the site's own keyboard, which comes up with the round. Close, above its keys, brings your phone's own. A phone holds up to three creatures and one bunch of gnats at once. A wrong key is counted and not typed. The keyboard's Return key lets go of the word you picked so you can pick another. The Pause button at the start of the bar above the round pauses, and closing the keyboard pauses too.
{% endguideTab %}
{% guideTab "On a computer" %}
Type on your keyboard. A wrong key is counted and not typed. <kbd>Backspace</kbd> takes back your last letter, and <kbd>Enter</kbd> lets go of the word you picked so you can pick another. The Elder keeps the words you have already finished. <kbd>Escape</kbd> pauses, and so does leaving the window.
{% endguideTab %}
{% endguideTabs %}

When your device asks for less motion, the fire does not sway, the light does not flicker, no sparks fly, no snow falls, no cloud drifts, and the gorilla who tends the fire stands still. The creatures still come.

{% if site.accounts.enabled and site.playRooms -%}
### Keep the Fire with friends

Two to four can keep one fire, in [Play together](/games/together/?game=fire). The wood is shared out in sides, one for each seat, and your side sends you creatures at your own pace. A creature on another side is dim, and it is not yours to type until it enters the ring of light. Inside the ring any word is anyone's, so a quick hand can help a slow one. A word someone has begun carries their mark and is theirs for a moment.

The logs are shared: a creature that reaches the fire takes one, and a boar takes two. A wave that costs no log mends one. No one side can cost more than half the logs, so a night is never lost by one person alone. If you stop typing for a while, your side sends nothing new and costs nothing more until you type again. There is one flare for the whole party, and anyone may type `flare`. A night is five waves, and the game plays any seat that is empty and says so. Between waves you each take one of three cards by typing its word. A card marked for all helps everyone and goes to the first to finish it; a card marked for you is yours alone. A night with friends has no gnats and no Elder.

{% endif -%}
### What Keep the Fire saves and counts

Each mode keeps your highest score in it as its personal best, and Short night, Long night, and Tonight keep the highest pace at which you saw dawn. Your missed words from tests can come up on the creatures, except in Tonight and on a list you chose for the watch. A kept round counts as [every game's does](/guide/games/#what-a-kept-game-round-counts-toward): it adds nothing to your level or measured speed.
