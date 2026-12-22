## Layout modifiers

Layout modifiers change the keys: which layout reads them, which key types which letter, and what stands between the words. They work in every test that has modifiers.

### The layout modifiers

Each is a switch under **The layout** in [Modifiers](/guide/test-modifiers/). A run with one on sets no personal best.

| Modifier | What it does |
|---|---|
{% for g in modifiers.groups %}{% if g.kind == "layout" %}{% for m in g.items %}| {{ m.name }} | {{ m.hint }} |
{% endfor %}{% endif %}{% endfor %}

### Layout cycling

**Layout cycling** reads your keys through the key map of each layout you choose, whatever your computer's own layout is. The on-screen keyboard and the line under the text follow each change, and the line says "Layout:" and the layout's name.

Choose two to four layouts in **[Layout cycling, layout 1](/settings/typing-test/#pref-modLayout1)**, **[layout 2](/settings/typing-test/#pref-modLayout2)**, **[layout 3](/settings/typing-test/#pref-modLayout3)**, and **[layout 4](/settings/typing-test/#pref-modLayout4)**. It starts with QWERTY (US), Dvorak, and Colemak. With fewer than two layouts it does nothing.

**[Layout changes](/settings/typing-test/#pref-modLayoutEvery)** says when the layout moves on: {% for o in modifiers.every %}{% if loop.last %}or {% endif %}{{ o.label | lower }}{% if not loop.last %}, {% endif %}{% endfor %}. It starts at {% for o in modifiers.every %}{% if o.value == modifiers.defaults.modLayoutEvery %}{{ o.label | lower }}{% endif %}{% endfor %}. Your history files the run under the layout it began in.

### Mirrored keys

**Mirrored keys** swaps each key of the number row and the three letter rows with the key across from it: `q` and `p`, `a` and the key under your right little finger, `1` and `0`. Other keys stay. The swap follows the key you press on the layout you use. Mirrored keys is a different thing from **Mirrored** in [View modifiers](/guide/view-modifiers/), which draws the text turned and leaves your keys alone.

### Spaces between the words

**No spaces** runs the words together and passes over each space for you. A space you type is a mistake. **Underscores for spaces** puts an underscore between the words, and you type the underscore in place of the space. A space typed there is a wrong key.

### Which layout modifiers cannot be on together

- Layout cycling and Mirrored keys each change which key types which letter, so only one of them can be on.
- No spaces and Underscores for spaces, since each takes the place of the space.
