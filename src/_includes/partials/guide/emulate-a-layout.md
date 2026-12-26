## Emulate a layout

**Emulate this layout** makes each physical key type the character your chosen [keyboard layout](/guide/keyboard-layouts/) has there, whatever your operating system is set to. You can learn Dvorak or Colemak on a QWERTY machine without installing anything. It starts off, and it is in [Settings, Keyboard](/settings/keyboard/#pref-layoutEmulate), under the layout row.

### How emulation reads a key

Choose the layout you want to learn under [Keyboard layout](/settings/keyboard/#set-layout), then turn on [**Emulate this layout**](/settings/keyboard/#pref-layoutEmulate). From then on a key is read by where it sits on the keyboard, not by the letter your system makes. Press the key that is S on QWERTY while Dvorak is chosen, and the test gets an O.

{% guideFlow "What happens when you press a key" %}
press: You press | a key [strong]
on: Is Emulate this | layout on?
own: A shortcut, AltGr | or an input method?
sys: Your system's | character types
lay: The chosen layout's | character types
press -> on
on -> sys
on -> own
own -> sys
own -> lay
- You press a key in a test.
- With Emulate this layout off, the character your system makes is typed.
- With it on, a shortcut, an AltGr character, or an input method still goes to your system.
- Any other key types the character the chosen layout has on that key.
{% endguideFlow %}

### What it covers

It covers the plain layer and the Shift layer. It also composes the layout's dead keys: with Spanish chosen, the acute accent waits for the next letter, so you can type an accented letter on a US machine. Pressing Space types the accent alone, and Backspace or Escape cancels it.

### What it leaves alone

- Shortcuts with <kbd>Ctrl</kbd>, <kbd>Alt</kbd> or <kbd>Cmd</kbd> are shortcuts, not text.
- AltGr characters keep using your system layout.
- Phone keyboards and input methods keep using your system. A keyboard attached to a phone is emulated.
- Space, Enter, Tab, Backspace, and the number pad pass through as they are.
- The Numpad layout has no table to emulate.
- The games read the keyboard themselves, so they keep using your system layout.

On Chrome for Linux, if your system's own layout has dead keys, the letter after one can come out as your system's composed character rather than the emulated one.

### Emulation and the heatmap

With emulation off, typing uses whatever your system produces, so choose the layout your system uses and the heatmap will match your fingers. With it on, choose the layout you are learning, and the heatmap, the on-screen keyboard, and the finger report follow it.

**Layout cycling**, one of the [layout modifiers](/guide/layout-modifiers/), reads your keys through the layouts you choose for it, whatever this switch says.

### Where it is kept

Emulation describes the machine, so it stays on this device{% if site.accounts.enabled %} and your account does not carry it to your other devices{% endif %}. [**Reset settings**](/settings/profile-and-data/#reset-settings) leaves it as it is.
