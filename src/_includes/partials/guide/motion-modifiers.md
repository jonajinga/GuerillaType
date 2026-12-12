## Motion modifiers

Motion modifiers move the text or the page all through a run. Each is off until you turn it on, and none moves while your device or the site is set to reduce motion.

### Before you turn one on

{% for g in modifiers.groups %}{% if g.kind == "motion" %}{{ g.footnote }}{% endif %}{% endfor %} The picker shows this warning under the group.

Nothing in a modifier flashes or strobes. You can turn a motion modifier off at any time with **Turn off**, at the top of the picker.

### The motion modifiers

Each is a switch under **Motion** in [Modifiers](/guide/test-modifiers/). A run with one on sets no personal best.

| Modifier | What it does |
|---|---|
{% for g in modifiers.groups %}{% if g.kind == "motion" %}{% for m in g.items %}| {{ m.name }} | {{ m.hint }} |
{% endfor %}{% endif %}{% endfor %}

### When the motion stops

None of them moves while your device asks for reduced motion, or while **[Motion](/settings/accessibility/#pref-motion)** is off in Settings, under Accessibility. The modifier stays on and its name is still on the results card, but the text stands still. See [Accessibility](/guide/accessibility/).

### Which motion modifiers cannot be on together

- Swaying text, Turning text, and Shaking text each turn or move the text box, so only one of the three can be on.
- Breathing text goes with none of Swaying text, Turning text, Shaking text, and A moving background.
- Turning letters and Wavy letters each move the letters you have not typed yet, so they do not go together.

### What stays the same

You type the same words, and what counts as right does not change. A screen reader still hears the word to type.
