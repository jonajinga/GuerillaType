## Typing Golf

[Typing Golf](/practice/typing-golf/) gives you nine short texts, each a proverb or a quote, and you type them in as few strokes as you can. It trains you to type cleanly, since every mistake has to be taken back.

{% guideTabs "Device" %}
{% guideTab "On a phone" %}
{% guideShot "game-golf", "phone", "The Typing Golf start screen on a phone: a Games link, the title with a pin button, a speaker button, and an information button, three mode tabs named Short, Long, and Daily with Short chosen, and a wide Start button.", "The Typing Golf start screen on a phone." %}
{% endguideTab %}
{% guideTab "On a computer" %}
{% guideShot "game-golf", "computer", "The Typing Golf start screen on a computer: a Games link, the title with a pin button, a speaker button, and an information button, three mode tabs named Short, Long, and Daily with Short chosen, and a wide Start button.", "The Typing Golf start screen on a computer." %}
{% endguideTab %}
{% endguideTabs %}

### What you do in Typing Golf

A round is nine holes, and each hole is a short text. Its par is its number of characters, spaces and punctuation included: the keys a clean typing takes. Capitals and punctuation are part of the text, so type them as written. Curly quotes and apostrophes type with their plain keys.

Every right key is a stroke, and so is every Backspace. Type a hole without a mistake and you make par.

The line you type is the line the ball flies. A ring shows where it will come down: in the cup at par, beside it at one over, in the sand at two, and in the water, or on the ground before the green, past that. Your last key strikes the ball.

### How a round of Typing Golf begins and ends

Choose a course and press **Start**. There is no clock. A hole ends on its last character, with nothing to press after it, and its result shows for a moment before the next hole begins. After the ninth hole a scorecard shows each hole's par, your strokes, and the result, with the totals, under a photograph of your best hole. On it, E is even with par and +1 is one stroke over. Pause, then **End round**, ends the round early.

### How Typing Golf is scored

A wrong key is typed in red and struck through. Type the right key, or take the wrong one out with **Backspace** first: either way the mistake is one stroke over par. Taking back a right letter costs a stroke, and typing it again costs another.

A hole scores 3 points at par, 2 at one over (a bogey), 1 at two over (a double bogey), and none for more. Your score is the points of the round, so 27 is a perfect card.

### The courses of Typing Golf

| Course | What you play |
|---|---|
{% for g in games %}{% if g.id == "golf" %}{% for m in g.modes %}| {{ m.label }} | {{ m.line }} |
{% endfor %}{% endif %}{% endfor %}

### The daily course of Typing Golf

The daily course is nine proverbs chosen by the date, the same for everyone. It changes at midnight UTC. Its last screen says how far over par you were.

Only the first round of a day that you play to its ninth hole on a device counts toward your best. After it, **Play again** plays the same nine holes for practice, and the round counts toward no best.

{% if site.accounts.enabled %}
Signed in, the day's course has a [board](/guide/game-boards/) of its own, and an account has one round a day for it: the first one you start. If you are in a [camp](/camps/), a card under the buttons shows how each member did today, the fewest strokes first. Each person plays when they like. A member whose round is not on the board shows as "No card yet". To stay off the card, turn off [Post my runs to the boards](/you/account/#post-runs) before you play.
{% endif %}

{% if site.accounts.enabled %}
### A match in Typing Golf

**Make a match** gives nine proverbs to two to four people, the same for each. It copies the link and opens the match's page, where **Ask friends** tells a friend of it. A match is open for seven days. You need no account: without one you play as a guest, under a codename made for the visit.

Each of you plays when you like, once. The others' balls lie where they came down, each with its own shape, and the plate counts everybody over the holes you have played. Nobody sees another's strokes before their own round is in. If you stop in the middle of a round, **Resume** on the match's page goes on from the key you had reached, on the same device.

The fewest strokes over par win, and time counts for nothing. With the same strokes you are level. A guest's strokes go into the match when they press **Send my card**. **Again** makes a match of nine other holes and tells those who played.
{% endif %}

### The keys in Typing Golf

{% guideTabs "Device" %}
{% guideTab "On a phone" %}
Type on the site's own keyboard, which comes up with the round. Close, above its keys, brings your phone's own. Its Backspace key takes back one character for one stroke. The keyboard's Return key does nothing here. The Pause button at the start of the bar above the round pauses, and closing the keyboard pauses too.
{% endguideTab %}
{% guideTab "On a computer" %}
Type on your keyboard. <kbd>Backspace</kbd> takes back one character for one stroke. Held with <kbd>Ctrl</kbd>, <kbd>Alt</kbd>, or <kbd>Cmd</kbd>, it takes back a word at a time, for the same one stroke. <kbd>Enter</kbd> does nothing here. <kbd>Escape</kbd> pauses, and so does leaving the window.
{% endguideTab %}
{% endguideTabs %}

### What Typing Golf saves and counts

Each of the three courses keeps your highest score on it as its personal best. The texts are in English, whatever your word list. A kept round counts as [every game's does](/guide/games/#what-a-kept-game-round-counts-toward): it adds nothing to your level or measured speed, and it counts toward missions that ask for rounds of Typing Golf.
