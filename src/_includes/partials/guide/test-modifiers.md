<h2 id="test-modifiers">Modifiers</h2>

A modifier changes a test without changing what the test is: its words, how the text looks or moves, how the words reach you, or the keys. You can turn several on at once, and a run with one on sets no personal best.

### Turn a modifier on

{% guideTabs "Device" %}
{% guideTab "On a phone" %}
{% guideShot "modifiers", "phone", "The Modifiers sheet on a phone: a search field, an On list with Mirrored and a Turn off button, and the groups The words and The view, with The view open and its switches below, Mirrored switched on.", "The Modifiers sheet on a phone, with Mirrored on." %}
{% endguideTab %}
{% guideTab "On a computer" %}
{% guideShot "modifiers", "computer", "The Modifiers window on a computer: a search field, an On list with Mirrored and a Turn off button, and the groups The words and The view, with The view open and its switches below, Mirrored switched on.", "The Modifiers window on a computer, with Mirrored on." %}
{% endguideTab %}
{% endguideTabs %}

1. Press **Options**, then **Modifiers**. On a phone, press the name of the test at the top, then **Modifiers**.
2. Press a group to open it, or type in **Search modifiers**.
3. Press a name to read its one line, and switch it on.
4. Close it. The test starts again, with the same words if it had not begun and only the view or the layout changed, and with new words otherwise.

The modifiers that are on are listed at the top under **On**. Press **Turn off** beside one to turn it off. [Modifiers in Settings](/settings/typing-test/#modifiers), under Typing test, is the same picker. A modifier stays on, for this profile, until you turn it off, and the Modifiers row in Options names the ones that are on.

### The groups

The picker lists the modifiers by name in {{ modifiers.groups.length }} groups, {{ modifiers.list.length }} modifiers in all. Each group but the last has an article.

| Group | Modifiers | Article |
|---|---|---|
{% for g in modifiers.groups %}| {{ g.title }} | {{ g.items.length }} | {% if g.kind != "run" %}See {% endif %}{% if g.kind == "words" %}[Word modifiers](/guide/word-modifiers/){% elif g.kind == "view" %}[View modifiers](/guide/view-modifiers/){% elif g.kind == "motion" %}[Motion modifiers](/guide/motion-modifiers/){% elif g.kind == "listen" %}[Listening modifiers](/guide/listening-modifiers/){% elif g.kind == "layout" %}[Layout modifiers](/guide/layout-modifiers/){% else %}This article{% endif %} |
{% endfor %}
{% for g in modifiers.groups %}{% if g.kind == "run" %}{% for m in g.items %}**{{ m.name }}** is the only modifier in {{ g.title }}. {{ m.hint }}{% endfor %} During a run it says once, in a message, that a restart is refused.{% endif %}{% endfor %}

### Which tests take modifiers

Modifiers apply to the tests in the test bar: the timed, word, quote, dialogue, and dictionary tests, and zen and adaptive practice. A lesson, a drill, a book, a text of your own, a challenge, and Letters practice are typed without them{% if site.accounts.enabled %}, and so is a ranked run{% endif %}.

The word modifiers change the words of a timed test, a word test, zen, and adaptive practice. A quote, a dialogue passage, and a dictionary entry keep their own words. The other groups work in every one of those tests, except that Memory needs a word test, a quote, a dialogue passage, or a dictionary entry. A modifier that is on and does nothing in the test you are in says why, in italics under its row, for example "A quote keeps its own words."

### What a modifier does to a run

A run with any modifier on is named with it on its results card, in your history, and in a line under the text, for example **with backward, mirrored**. It sets no personal best and earns no speed achievement. See [Runs that set no best](/guide/runs-that-set-no-best/).

The address of a test carries its modifiers, so a test you pin opens with them on. The link to a shared run carries them too, so **Type this test** types it under them. See [Sharing a run](/guide/sharing-a-run/).

### Modifiers that cannot be on together

Some pairs cannot be on together, because one undoes the other or together they would hide every word. Turning one on turns the other off, and the picker says so, for example "Mirrored keys and Layout cycling cannot be on together, so Layout cycling is now off." Each family's article lists its own pairs.

### Safety and screen readers

Nothing in a modifier flashes. A screen reader hears the modifiers before the run starts, and its line of words still names the word to type, however the text is drawn. See [Motion modifiers](/guide/motion-modifiers/) for the ones that move.
