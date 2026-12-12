<h2 id="site-accessibility">Accessibility</h2>

Everyone who types should be able to use this site. It is not all the way there yet, so this article says what the site does today and which settings help.

### Using the keyboard alone

The first <kbd>Tab</kbd> on every page reaches a link that skips straight to the main content, and a visible ring shows where the keyboard is. The header's sections open with <kbd>Enter</kbd>, and <kbd>Esc</kbd> closes one and puts the keyboard back on its button.

You can use the site with the keyboard alone. The test takes the keyboard when you start typing; to give it back, press <kbd>Tab</kbd> twice, or <kbd>Esc</kbd>.

### Using a screen reader

[Read the test aloud](/settings/accessibility/#pref-readAloud), in Settings under Accessibility, sets what a screen reader says while you type. The start and the end of a test are always said, and your speed is never read out during it.

| Choice | What you hear |
|---|---|
| Each word as you reach it | The word to type now and the next one. This is what the site starts with. |
| Each word, and every mistake | The same, and each mistake as it happens. |
| Nothing while you type | The start, then the result at the end. |

In a lesson, the screen reader is also told the lesson's keys and the fingers that type them. The typing test is built so a screen reader can follow it, and the site's own checks of it pass. Testing with real screen readers is still to come; if you use one and something gets in your way, say so through the [contact page](/contact/).

### Words spoken by your browser

The settings under **Spoken words** have your browser read the text aloud in a voice on your device, so nothing you type leaves it. With them on, a screen reader is told only when a test starts and ends, so two voices never talk at once.

- [Read aloud while you type](/settings/accessibility/#pref-speech) chooses what is spoken: each word, each key and its finger, or each sentence before you type it.
- [Voice](/settings/accessibility/#pref-speechVoice) picks one of the voices on your device, for the language of your word list.
- [Speaking rate](/settings/accessibility/#pref-speechRate) runs from half the usual rate to twice it.
- [Speaking volume](/settings/accessibility/#pref-speechVolume) is apart from the typing sounds.

### One-key shortcuts and search

When you are not typing, <kbd>?</kbd> opens the list of keyboard shortcuts and <kbd>/</kbd> opens search. [Turn off the one-key shortcuts](/settings/accessibility/#pref-singleKeyShortcutsOff) if they get in your way, or if you use speech input. <kbd>Ctrl</kbd> and <kbd>/</kbd> still open the list, and <kbd>Ctrl</kbd> and <kbd>K</kbd> still open search.

Two more settings sit beside it. [Command line list](/settings/accessibility/#pref-commandList) chooses how search lists settings, and [Recent searches](/settings/accessibility/#pref-recentSearches) keeps the last three results you opened, in this browser only.

### Less motion

To make the animations stop, turn off [Motion](/settings/accessibility/#pref-motion). If your device asks for less motion, or Motion is off, nothing on the site eases or fades: pages, menus and windows change at once. A device that asks for less motion gets this already, and the switch then shows off. In the games the play itself still moves, since that is the game, but the flashes, fades and fireworks stop.

### Contrast, themes and fonts

In every one of the site's {{ themes.length }} themes, typed text and untyped text reach a contrast of 4.5 to 1 against the page, and the color of a wrong key, the cursor and the focus ring reach 3 to 1, the ratios level AA of the Web Content Accessibility Guidelines (WCAG) 2.2 asks for. The build stops if a theme falls short. In a few themes, typed and untyped text are still too alike; those are being fixed.

[Theme](/settings/look/#theme) holds the high-contrast themes, **High contrast light** and **High contrast dark**, and **Large Print**. These typing settings make the text easier to read:

- [Typing font](/settings/while-you-type/#pref-typingFont) has a group, **Made to be easy to read**, with fonts such as Atkinson Hyperlegible, Lexend and OpenDyslexic.
- [Text size](/settings/while-you-type/#pref-fontSize) and [Line width](/settings/while-you-type/#pref-maxLineWidth) set how big the text is and how wide a line runs.
