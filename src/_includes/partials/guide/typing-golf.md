## Typing Golf

[Typing Golf](/practice/typing-golf/) gives you nine short texts, each a proverb or a quote, and you type them in as few strokes as you can. It trains you to type cleanly, since every mistake has to be taken back.

{% guideTabs "Device" %}
{% guideTab "On a phone" %}
{% guideShot "game-golf", "phone", "The Typing Golf start screen on a phone: a Games link, the title with a pin button and an information button, two mode tabs named Short course and Long course with Short course chosen, and a wide Start button.", "The Typing Golf start screen on a phone." %}
{% endguideTab %}
{% guideTab "On a computer" %}
{% guideShot "game-golf", "computer", "The Typing Golf start screen on a computer: a Games link, the title with a pin button and an information button, two mode tabs named Short course and Long course with Short course chosen, and a wide Start button.", "The Typing Golf start screen on a computer." %}
{% endguideTab %}
{% endguideTabs %}

### What you do in Typing Golf

A round is nine holes, and each hole is a short text. Its par is its number of characters, spaces and punctuation included: the keys a clean typing takes. Capitals and punctuation are part of the text, so type them as written. Curly quotes and apostrophes type with their plain keys.

Every right key is a stroke, and so is every Backspace. Type a hole without a mistake and you make par.

### How a round of Typing Golf begins and ends

Choose a course and press **Start**. There is no clock. A hole ends on its last character, with nothing to press after it, and its result shows for a moment before the next hole begins. After the ninth hole a scorecard shows each hole's par, your strokes, and the result, with the totals. Pause, then **End round**, ends the round early.

### How Typing Golf is scored

A wrong key is typed in red and struck through, and nothing more types until you press **Backspace** to take it out. So each mistake is one stroke over par. Taking back a right letter costs a stroke, and typing it again costs another.

A hole scores 3 points at par, 2 at one over (a bogey), 1 at two over (a double bogey), and none for more. Your score is the points of the round, so 27 is a perfect card.

### The courses of Typing Golf

| Course | What you play |
|---|---|
{% for g in games %}{% if g.id == "golf" %}{% for m in g.modes %}| {{ m.label }} | {{ m.line }} |
{% endfor %}{% endif %}{% endfor %}

### The keys in Typing Golf

{% guideTabs "Device" %}
{% guideTab "On a phone" %}
Type on your phone's keyboard, or on the site's own typing keyboard if you turned it on under [Typing keyboard](/settings/keyboard/#pref-mobileKeyboard). Its Backspace key takes back one character for one stroke. The keyboard's Return key does nothing here. The Pause button at the start of the bar above the round pauses, and closing the keyboard pauses too.
{% endguideTab %}
{% guideTab "On a computer" %}
Type on your keyboard. <kbd>Backspace</kbd> takes back one character for one stroke. Held with <kbd>Ctrl</kbd>, <kbd>Alt</kbd>, or <kbd>Cmd</kbd>, it takes back a word at a time, for the same one stroke. <kbd>Enter</kbd> does nothing here. <kbd>Escape</kbd> pauses, and so does leaving the window.
{% endguideTab %}
{% endguideTabs %}

### What Typing Golf saves and counts

Each course keeps your highest score on it as its personal best. The texts are in English, whatever your word list. A kept round counts as [every game's does](/guide/games/#what-a-kept-game-round-counts-toward): it adds nothing to your level or measured speed, and it counts toward missions that ask for rounds of Typing Golf.
