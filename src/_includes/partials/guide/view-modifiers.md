## View modifiers

View modifiers change how the text looks, or how much of it you see, and leave the words as they are. They work in every test that has modifiers, and you always type each word as it is spelled.

### The view modifiers

Each is a switch under **The view** in [Modifiers](/guide/test-modifiers/). A run with one on sets no personal best.

| Modifier | What it does |
|---|---|
{% for g in modifiers.groups %}{% if g.kind == "view" %}{% for m in g.items %}| {{ m.name }} | {{ m.hint }} |
{% endfor %}{% endif %}{% endfor %}

{% guideTabs "Device" %}
{% guideTab "On a phone" %}
{% guideShot "mirrored", "phone", "A timed test on a phone with Mirrored on: the words are drawn as a mirror shows them, with each line starting from the right, and the line With mirrored under the text.", "A timed test on a phone with Mirrored on." %}
{% endguideTab %}
{% guideTab "On a computer" %}
{% guideShot "mirrored", "computer", "A timed test on a computer with Mirrored on: the words are drawn as a mirror shows them, with each line starting from the right, and the line With mirrored under the text.", "A timed test on a computer with Mirrored on." %}
{% endguideTab %}
{% endguideTabs %}

### Hide, fade, and blur words

- **Words fade** fades a word once you have typed it.
- **Next words hidden** shows the word you are on and the words after it that you choose in **[Words shown ahead](/settings/typing-test/#pref-modAhead)**: {% for o in modifiers.ahead %}{% if loop.last %}or {% endif %}{{ o.label | lower }}{% if not loop.last %}, {% endif %}{% endfor %}. It starts at {% for o in modifiers.ahead %}{% if o.value == modifiers.defaults.modAhead %}{{ o.label | lower }}{% endif %}{% endfor %}.
- **One word at a time** shows only the word you are on.
- **Read ahead** hides the word you are on once you start, so you type it from memory while you read on. **[Read ahead hides](/settings/typing-test/#pref-modReadAhead)** chooses how much it hides: {% for o in modifiers.hidden %}{% if loop.last %}or {% endif %}{{ o.label | lower }}{% if not loop.last %}, {% endif %}{% endfor %}. It starts at {% for o in modifiers.hidden %}{% if o.value == modifiers.defaults.modReadAhead %}{{ o.label | lower }}{% endif %}{% endfor %}.
- **Every other word hidden** hides every second word until you reach it.
- **Blurred words ahead** blurs the words after the one you are on until you reach them.

### Memory

**Memory** shows the words for a few seconds and then hides the ones you have not typed yet. It works in word tests, quotes, dialogue passages, and dictionary entries, which do not grow while the words are hidden, and not in a timed test. The words show for 2 seconds and half a second for each word, and never less than 4 seconds or more than 20. The line under the text says how long, for example "The words hide 12 seconds after they appear." The words go over a short fade, and at once with reduced motion.

### Letters drawn out of order

**Letters in reverse**, **Shuffled letters**, and **Missing letters** change only how a word looks. You type the word as it is spelled, and that is what counts as right. A screen reader still hears the word to type.

### Turning the text

**Mirrored** and **Upside down** draw the whole text turned. Your keys are unchanged. For a different layout of the keys, see [Mirrored keys](/guide/layout-modifiers/). **Scan lines** glows the text behind faint lines, like an old monitor, and nothing flickers.

### Which view modifiers cannot be on together

- Next words hidden, One word at a time, Read ahead, and Memory: none of these goes with another of the four.
- Next words hidden with Blurred words ahead.
- One word at a time with Every other word hidden and with Blurred words ahead.
- Letters in reverse with Shuffled letters.
- Listen only with every view modifier that hides, blurs, reorders, or blanks words. See [Listening modifiers](/guide/listening-modifiers/).
