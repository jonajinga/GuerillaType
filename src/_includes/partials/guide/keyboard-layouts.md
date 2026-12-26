## Keyboard layouts

Your keyboard layout tells the site which key carries which character. The heatmap, the on-screen keyboard, and the finger report use it, so they land on the right keys. It starts as QWERTY (US), and you choose it under [Keyboard layout](/settings/keyboard/#set-layout) in Settings, Keyboard.

{% set byFamily = layouts | groupby("family") %}
### What it changes, and what it does not

The layout decides how the heatmap, the on-screen keyboard, and the finger report are drawn, and which finger each key belongs to. It does not change what your keys type. Unless [Emulate a layout](/guide/emulate-a-layout/) is on, typing follows your operating system's layout, so set this to the layout your system uses and the heatmap will match your fingers.

With emulation off, if the letters you type keep disagreeing with the layout you chose, a notice appears once in a visit. It says that the keys do not match the layout in Settings, and that the heatmap and finger stats will land on the wrong keys.

### The layouts

There are {{ layouts.length - 1 }} layouts and a numpad, grouped as {% for f in layoutFamilies %}{% if f != "Pad" %}{% if loop.revindex == 2 %}and {% endif %}{{ f if f in ["QWERTY", "Cyrillic", "Greek", "Hebrew", "Dvorak", "Colemak"] or f == "Arabic script" else f | lower }}{% if loop.revindex > 2 %}, {% endif %}{% endif %}{% endfor %} layouts. BÉPO, Neo, and Bone are among the alternatives.

{% set familyRows = [] %}{% for f in layoutFamilies %}{% set familyRows = (familyRows.push([f, byFamily[f].length]), familyRows) %}{% endfor %}
{% guideChart "Layouts in each group", familyRows, "layouts", "Group" %}

| Group | Layouts |
| --- | --- |
{% for f in layoutFamilies %}| {{ f }} | {% for l in byFamily[f] %}{{ l.name }}{% if not loop.last %}; {% endif %}{% endfor %} |
{% endfor %}

### The numpad

Choose **Numpad** alongside the [number pad drills](/drills/) to see the 10-key pad and its right-hand finger assignments instead of the main board. See [Number pad](/guide/number-pad/).

### Choose it from your menu

Your picture's menu has a **Settings** window with a **Keyboard layout** row, which changes the same setting.

### Where the layout is kept

The layout describes the machine, not you, so it stays on this device{% if site.accounts.enabled %}: your account does not carry it to your other devices{% endif %}. [**Reset settings**](/settings/profile-and-data/#reset-settings) leaves it as it is.

To draw a different layout on the on-screen keyboard than the one you type on, see [Layout the keyboard draws](/guide/on-screen-keyboard/).
