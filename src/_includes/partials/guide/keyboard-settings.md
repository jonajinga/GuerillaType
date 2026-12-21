<h2 id="keyboard-settings">Keyboard settings</h2>

These settings tell the site which layout your keyboard has, draw a keyboard under the text, and say whether this device has a physical keyboard. Your layout decides how the heatmap, the on-screen keyboard and the finger report are drawn.

### Your layout

| Setting | What it does | Choices |
|---|---|---|
| **[Keyboard layout](/settings/keyboard/#set-layout)** | Tells the heatmap, the live keyboard and the finger stats which key carries which character. Unless Emulate this layout is on, typing itself follows your operating system's layout, so set this to match it. Told in [Keyboard layouts](/guide/keyboard-layouts/). | A list of layouts, grouped by family. Starts at QWERTY. |
| **[Emulate this layout](/settings/keyboard/#pref-layoutEmulate)** | Types as if the chosen layout were installed: each physical key types that layout's character, whatever your operating system is set to. Told in [Emulate a layout](/guide/emulate-a-layout/). | On or off. Starts off. |

### Drawing the keyboard under the text

| Setting | What it does | Choices |
|---|---|---|
| **[On-screen keyboard](/settings/keyboard/#pref-showVirtualKeyboard)** | Draws a keyboard below the text and marks the next key. Told in [The on-screen keyboard](/guide/on-screen-keyboard/). | On or off. Starts off. |
| **[Build your keyboard](/settings/keyboard/#kb-workbench-open)** | Opens the workbench, where you build the keyboard's look and feel. Told in [The workbench](/guide/the-workbench/). | A link. |
| **[What it lights](/settings/keyboard/#pref-keyboardMode)** | What the keyboard lights: the next key and its finger, each key as you press it, or nothing. | The next key to press, and the finger for it; Each key for a moment as you press it; Nothing: a plain keyboard. Starts at The next key to press, and the finger for it. |
| **[Keyboard size](/settings/keyboard/#pref-keyboardSize)** | How wide the keyboard is drawn, from half its full width to all of it. It is kept on this device. | A slider. Starts at 100%. |
| **[Keyboard shape](/settings/keyboard/#pref-keyboardShape)** | How the keys are laid out in the drawing. It changes the picture only, not what a key types. | Staggered rows, like most keyboards; Split in two halves; Straight columns (ortholinear); Split, in straight columns; Alice: split, each half turned inward; Steno, in staggered rows; Steno, in straight columns. Starts at Staggered rows, like most keyboards. |
| **[Layout to draw](/settings/keyboard/#pref-keyboardLayout)** | Draws another layout than the one you type on, to learn where its keys are. | The keyboard layout above. Starts at The keyboard layout above. |
| **[Key labels](/settings/keyboard/#pref-keyboardLabels)** | How the keys are labeled. With Fading, every label shows until Stats shows you have learned that key, then the key is blank, and its label comes back if you start to miss it. | Fading; Lowercase; Capitals; Follow the Shift key; Blank keys. Starts at Fading. |
| **[Keys to draw](/settings/keyboard/#pref-keyboardKeys)** | How much of the keyboard is drawn: letters only, the smallest and easiest to read on a phone, letters and the number row, or the full keyboard. | Letters only; Letters and the number row; The full keyboard. Starts at Letters and the number row. |
| **[Color-code keyboard by finger](/settings/keyboard/#pref-keyboardFingerColors)** | Tints each key with the color of the finger that types it. | On or off. Starts on. |
| **[Keep the keyboard still](/settings/keyboard/#pref-keyboardStill)** | Shows a mistake as a steady mark with no shake, and stops the next key from pulsing. A device set to reduce motion gets this without the switch. | On or off. Starts off. |
| **[Lights while you type](/settings/keyboard/#pref-keyboardEffects)** | Calm keeps the keyboard to its quiet lights during a test. Effects lets every light play during a test. Told in [Keyboard lights](/guide/keyboard-lights/). | Calm; Effects. Starts at Calm. |
| **[Hide the keyboard while I type](/settings/keyboard/#pref-keyboardHidden)** | Puts the on-screen keyboard out of sight with your first key, brings it back when you make a mistake, and puts it away again after two seconds without one. It keeps its room, so the text never moves. | On or off. Starts off. |
| **[Use the plain keyboard](/settings/keyboard/#pref-plainKeyboard)** | Keeps the on-screen keyboard and the key map in Stats plain. Without it, the keyboard {% if site.quarters.on %}on your desk{% else %}in use{% endif %}, if you have one, gives them its keycap and case colors. Told in [Keyboards you own](/guide/keyboards-you-own/). | On or off. Starts off. |
{%- if held.handGuide %}
| **[Hand guide](/settings/keyboard/#pref-handGuide)** | Draws two hands under the text and lights the finger that types the next key. Told in [The hand guide](/guide/the-hand-guide/). | In the lessons that teach the keys; In every test; Off. Starts at In the lessons that teach the keys. |{% endif %}

### The physical keyboard and the typing keyboard

Both settings here belong to this device.{% if site.accounts.enabled %} Your account does not carry them to your other devices.{% endif %}

| Setting | What it does | Choices |
|---|---|---|
| **[This device has a physical keyboard](/settings/keyboard/#pref-physicalKeyboard)** | On a phone or tablet the site waits for a tap on the text before a run, to bring up the phone's keyboard. Turn this on if you type on a physical keyboard there, and each run takes your keys at once. Told in [A physical keyboard on a phone or tablet](/guide/physical-keyboard-on-a-phone/). | On or off. Starts off. |
| **[Typing keyboard](/settings/keyboard/#pref-mobileKeyboard)** | Taps the keys of the site's own keyboard, in the layout chosen above, instead of your phone's or tablet's keyboard. Close, above its keys, brings your own keyboard back. | On or off. Starts off. |
