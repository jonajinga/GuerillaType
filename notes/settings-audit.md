# Settings audit of November 2026: what GuerillaType offers and what was added

Checked 2026-11-01 against the code in this worktree (branch task/video-speed at e2ef8bb, four commits ahead of origin/main; those commits make Below the default for Indicate typos and let auto-advance work on phones). The audit lists the typing settings a typist could want, says what GuerillaType has for each, and says what to add. Status is as of that day; later releases are in CHANGELOG.md. Account settings need a sign-in and are not covered.

Every setting below is described in my own words. No code, CSS, wording, theme data or word lists were copied from any other project.

**Key.** have: GuerillaType has it, with the same effect. partial: it has part of it, fewer options, or the behavior with no switch. to add: nothing like it yet. by design: GuerillaType decided against it, and the decision is named.

**Totals.** 79 settings considered: 15 have, 28 partial, 33 to add, 3 by design.

## behavior (14)

| Setting | What it does | Options considered | GuerillaType | Status | Note |
|---|---|---|---|---|---|
| difficulty | Decides what fails a test: nothing, leaving a word with a mistake, or any one wrong key. | normal, expert, master | Settings > Test behavior > Difficulty | have | A failed run here shows its card and is not saved. |
| quick restart | Makes one key restart the test (or go to the test from another page). | off, esc, tab, enter | Settings > Test behavior > Quick restart (off, tab, esc, enter) | have | Tab then Enter restarts here whatever the choice. |
| repeat quote on restart | In quote mode, decides whether restarting mid-test brings back the same quote. | off, on | No switch. Repeat on the results card types the same text again. | partial | A restart mid-quote draws a new quote unless the address names one. |
| blind mode | Turns off the right and wrong coloring while you type. | off, on | Settings > Test behavior > Blind mode | have | Mistakes still count and show on the card. |
| always show word history | Opens the word-by-word record on the results screen without a click. | off, on | Results card > Details > Each word | have | Not a setting: open Details once and it stays open (`preferences.resultDetailsOpen`). |
| settings command list | Shows commands as one flat list, or only after you type ">". | flat, on request | none | to add | GuerillaType has no command line. Search (Ctrl+K or /) finds pages, not settings. |
| minimum speed | Fails the test if your speed drops under a number you set. | off, a number | Settings > Test behavior > Minimum speed (wpm), 0 to 400 | have | Checked at the end of each word from the third word on. |
| minimum accuracy | Fails the test if accuracy drops under a percentage you set. | off, 0 to 100 | Settings > Test behavior > Minimum accuracy (%) | have | |
| minimum word burst | Fails the test if a single word is typed slower than a number; a flexible form lowers the bar for longer words. | off, fixed, flex, with a number | Settings > Test behavior > Minimum burst (wpm) | partial | Fixed only, no flex. |
| British spellings | Swaps American spellings in the words for British ones; some may be missed. | off, on | none | to add | The site's own copy is American by decision (plans/copy.md, decision 1); that rule is about the site's sentences, not the words typed. |
| language | Picks the word list: a language and a size, or code. | many lists in groups, including English, further languages, code, and word games | Settings > Practice > Word list, and the word list in the mode bar | partial | 69 lists: 6 English, 34 in 20 languages besides English (21 languages with English), 20 code, 9 drills and collections. |
| test modifiers | Turns on modifiers that change the words, how the test behaves, or how it looks. Several can be combined. | 48 modifiers, listed below the table | none | to add | IDEAS.md already lists test modifiers, written fresh. |
| layout cycling | Picks the layouts that a layout-cycling modifier cycles through. | any layout | none | to add | Needs test modifiers first. |
| mixed languages | Picks the languages that a mixed-language modifier mixes. | any word lists | none | to add | Needs test modifiers first. |

The 48 modifier names are not repeated here; notes/modifiers.md describes each in its own words and says what this site does about it.

## input (13)

| Setting | What it does | Options considered | GuerillaType | Status | Note |
|---|---|---|---|---|---|
| freedom mode | Lets backspace go back into any earlier word, even one typed right. | off, on | No switch. Backspace always goes back into earlier words unless Confidence mode is on. | partial | GuerillaType always acts like "on"; there is no way to lock words that are already right. Its "Allow forward typing past errors" (Settings > Practice) is a different thing. |
| strict space | Makes a space typed at the start of a word count as a typed character instead of being ignored. | off, on | Settings > Test behavior > Strict space | partial | Different rule from the one described. GuerillaType never ignores a space typed early; its switch makes a space inside a word always a mistake, over Space skips words and Forgive errors. |
| opposite shift mode | Counts a capital as wrong unless the Shift on the other hand typed it; a keymap choice judges by the keymap layout, for remapping done in hardware. | off, on, keymap | none | to add | |
| stop on error | Holds the cursor at a wrong letter, or keeps you in a word until it is right. | off, word, letter | Settings > Test behavior > Stop on error (off, word, letter); also Typing assists > Stop cursor on error | have | |
| delete on error | Erases a mistake for you: the wrong letter and the one before it, or the whole word; the hard choices also step back a word when the first letter is wrong. | off, letter, letter hard, word, word hard | none | to add | |
| confidence mode | Stops backspace at the start of the current word, or takes it away. | off, on, max | Settings > Test behavior > Confidence mode (off, on, max) | have | |
| quick end | In word tests, ends the test as soon as the last word is typed, even with a mistake; off waits for a space after a wrong last word. | off, on | No switch. A test with a fixed text ends when the cursor passes the last character. | partial | GuerillaType always acts like "on". |
| indicate typos | Shows the key you actually pressed: under the letter, in its place, or both. | off, below, replace, both | Settings > Test behavior > Indicate typos (replace, below, off; default below) | partial | No "both". |
| hide extra letters | Hides letters typed past the end of a word, so the word never widens and pushes the line. | off, on | No switch. | partial | The engine never adds letters to a word: a letter typed where a space belongs is marked on that space, so lines never jump. |
| composition display | Chooses how a character still being built by an input method is shown. | off, below, replace | none | to add | Matters only for input-method languages, which GuerillaType does not offer yet. |
| lazy mode | Lets plain letters stand in for accented and special ones. | off, on | Settings > Test behavior > Lazy mode | have | GuerillaType keeps the accents on screen and accepts the plain letter. |
| layout | Emulates a keyboard layout in the browser, whatever the operating system uses. | many layouts | Settings > Practice > Keyboard layout, with Emulate this layout | partial | 31 layouts and a numpad. The layout also drives the heatmap and finger stats. Emulation covers the unshifted and Shift layers only. |
| code unindent on backspace | In code lists, backspace over leading tabs jumps to the end of the line above. | off, on | none | to add | GuerillaType's code lists are words with no indented lines, and tabs in your texts become spaces. |

## sound (4)

| Setting | What it does | Options considered | GuerillaType | Status | Note |
|---|---|---|---|---|---|
| sound volume | Sets how loud the sound effects are. | a slider | Settings > Sound > Volume (0 to 100 in steps of 5) | have | |
| key sound | Plays a sound on each key. | off, recorded switch sounds, plain waveforms | Settings > Sound > Sound theme: off and 10 themes, synthesized in the browser | partial | Nothing is downloaded for a sound here. |
| error sound | Plays a sound on a wrong key or a space pressed too soon. | off and several sounds | Settings > Sound > Error sound: thud, buzz, tick, off | partial | Here the error sound plays only while a key sound theme is on. |
| time warning | Warns with a sound near the end of a timed test. | off, a few chosen lengths | Settings > Sound > Time warning: off, 5, 10, 15 seconds | have | |

## cursor (5)

| Setting | What it does | Options considered | GuerillaType | Status | Note |
|---|---|---|---|---|---|
| smooth cursor | Makes the cursor glide between letters at a chosen speed. | off, slow, medium, fast | Settings > Practice > Smooth cursor motion (on by default) and Cursor glide speed (fast, medium, slow) | have | |
| cursor style | Picks the cursor's shape, or hides it. | off and several shapes | Settings > Practice > Cursor style: line, hairline, thick, block, outline, box, underline, dot | have | No way to hide the cursor. |
| pace cursor | Adds a second cursor moving at a steady speed: your recent average, your best, the best among your active tags, your last run, a number, or your fastest of the past day. | off, average, pb, tag pb, last, custom number, daily | Settings > Practice > Pace cursor: off, my average (last 20 runs in the mode), my personal best in the mode, a speed I choose (5 to 300 wpm) | partial | No last, tag pb or daily. |
| repeated pace | When you repeat a test, races you once against the run you just did, unless a pace cursor is already on. | off, on | none | to add | |
| pace cursor style | Picks the pace cursor's shape. | off and several shapes | none | to add | The pace cursor has one look. |

## appearance (24)

The last five rows apply only while the on-screen keyboard is on.

| Setting | What it does | Options considered | GuerillaType | Status | Note |
|---|---|---|---|---|---|
| live progress style | How the timer or words-left count shows during a test; flashing choices show it briefly every 15 seconds in timed tests. | off, bar, text, mini, flash text, flash mini | Settings > Practice > Timer and progress: bar and text, bar only, text only, off | partial | No mini or flash. |
| live speed style | Whether, and how large, the speed shows during a test. | off, text, mini | Settings > Practice > Show live speed during test | partial | On or off only, one size. |
| live accuracy style | The same, for accuracy. | off, text, mini | Settings > Practice > Show live accuracy | partial | On or off only. |
| live word burst style | The same, for the speed of single words. | off, text, mini | Settings > Practice > Show live burst | partial | On or off only, and the burst here is the speed over the last two seconds, not of the last word. |
| timer color | Picks which theme color the live numbers and bar use. | several theme colors | none | to add | |
| timer opacity | Sets how faint the live numbers and bar are. | 0.25, 0.5, 0.75, 1 | none | to add | |
| highlight mode | Picks what is marked as you type: the letter, the word, or the next one to three words. | off, letter, word, next word, next two words, next three words | none | to add | The cursor marks the current letter. |
| typed effect | Picks how finished words look: kept, hidden, faded, or dots. | keep, hide, fade, dots | none | to add | Typed letters are kept. |
| tape mode | Shows one line that slides sideways after each letter or each word. | off, letter, word | Mode bar > Display > tape, and the More menu | partial | Per letter only. |
| tape margin | Sets where the cursor sits in tape mode, as a percentage from the left. | 10 to 90 | none | to add | Fixed at 30 percent of the width. |
| smooth line scroll | Animates the move to the next line. | off, on | none | to add | Lines move at once. |
| show all lines | Shows every line of word, custom and quote tests instead of a three-line window. | off, on | No switch. | partial | Quotes, your texts, books and other long texts always show in full; time and word tests show three lines. |
| always show decimal places | Shows decimals on the results screen without hovering. | off, on | none | to add | The card rounds to whole numbers. |
| typing speed unit | Shows speed in a chosen unit. | wpm, cpm, wps, cps, wph | none | to add | wpm only. |
| start graphs at zero | Starts the result chart's speed axis at zero, or fits it to the run. | off, on | No switch. | partial | The chart always starts at zero (`stats/run-detail.js`). |
| max line width | Caps how wide the test runs, in characters; 0 means the full width. | a number | Settings > Practice > Line width: 40 to 120 characters, or Automatic | have | |
| font size | Sets the size of the test text. | a number | Settings > Practice > Typing font size: 1.2 to 3.2 rem, or Automatic | have | |
| font family | Picks the site's font, an installed font by name, or a font file you load. | named fonts, a font name, a local file | Settings > Practice > Typing font (29, System mono included) and Local font (a name) | partial | No file upload. Here the choice changes the typing text only, not the whole site. |
| keymap mode | Shows a keyboard during the test: plain, lighting the key you pressed, or lighting the next key. | off, static, react, next | Settings > Visual aids > On-screen keyboard | partial | Lights the next key and names its finger; no static or react. |
| keymap layout | Picks the layout drawn on the keyboard, or follows the emulated one. | follow the emulator, or any layout | No separate choice; the keyboard draws the Keyboard layout setting. | partial | |
| keymap style | Picks the keyboard's shape. | staggered, alice, matrix, split, split matrix, steno, steno matrix | none | to add | Staggered rows (ANSI or ISO) only. |
| keymap legend style | Picks how the key labels look. | lowercase, uppercase, blank, dynamic | none | to add | |
| keymap keys | Picks how much of the keyboard is drawn. | minimal, minimal numrow, full | none | to add | |
| keymap size | Scales the keyboard. | a slider | none | to add | |

## theme (7)

| Setting | What it does | Options considered | GuerillaType | Status | Note |
|---|---|---|---|---|---|
| flip test colors | Makes the text still to type bright and the typed text dim, the reverse of normal. | off, on | none | to add | |
| colorful mode | Colors the test words with the theme's main color instead of its text color. | off, on | none | to add | The default here stays black and white, with color only for meaning (plans/app.md, decision 4 of 31 October); a switch someone turns on would not break that. |
| custom background | Puts an image behind the site, from an address or a file kept in the browser, sized to cover, fit or stretch. | image address or local image; cover, contain, max | none | to add | |
| custom background filters | Once an image is set: blur, brightness, saturation and opacity for it. | four sliders | none | to add | |
| auto switch theme | Switches between a light and a dark theme to follow the system. | off, on | No switch. The theme follows the system until you choose one; the header switch and Alt+T move between your light and your dark theme, and each side keeps its last theme. | partial | Once you choose, the system is no longer followed. |
| random theme | After each test, changes to a random theme (from all, favorites, light, dark, the system's kind, or your own); the random pick is not saved. | off, on, favorite, light, dark, custom, auto | none | to add | |
| theme | Picks a preset theme, or builds one. | presets with favorites; a custom builder with named colors, load from preset, share, save | Settings > Theme > Preset (60: 18 light, 42 dark) and Settings > Custom theme (8 colors, starting from the current theme; save, copy JSON, import JSON; a contrast warning) | partial | No favorites. |

## hide elements (5)

| Setting | What it does | Options considered | GuerillaType | Status | Note |
|---|---|---|---|---|---|
| show key tips | Shows the line of keyboard tips at the foot of the page. | hide, show | No switch. The practice page always shows its tip line (Tab Enter restart, Esc end the test). | partial | |
| out of focus warning | Warns when the test cannot take keys, after a second without focus. | hide, show | No switch. Before a run, "Click or press a key to start" shows while the text lacks focus. | partial | Nothing shows if focus leaves during a run. The page chose a line over a blur (plans/app.md, 4a). |
| caps lock warning | Warns while Caps Lock is on. | hide, show | none | to add | |
| show average | Shows your average speed, accuracy or both over the last 10 tests. | off, speed, acc, both | none | to add | |
| ads | Chooses how many ads show. | off and several levels | none | by design | Free, with one gift link (CLAUDE.md, rules that never bend); the site has no ads. |

## danger zone (3, and 4 in "the rest")

"The rest" is a dialog of four niche settings; they are listed after the first three.

| Setting | What it does | Options considered | GuerillaType | Status | Note |
|---|---|---|---|---|---|
| import/export settings | Saves the settings to a JSON file, or loads them from one. | import, export | Settings > Profile > Backup & transfer moves a whole profile (runs and settings) as JSON; Settings > Presets keeps the settings in up to eight slots. | partial | No file of settings alone. |
| cookie preferences | Reopens the cookie consent choices. | open | none | by design | No tracking cookies, so there is nothing to consent to: the privacy page promises none, and plans/copy.md (decision 5) fixes the sentence that Umami uses no cookies. Signed in, one session cookie. |
| reset settings | Puts every setting back to its default, keeping tags and presets. | one button | none | to add | Start over has Forget weak keys and Delete everything; font size and line width each have an Automatic button. |
| joke on a zero result | Shows a joke when a test ends at 0 wpm. | off, on | none | by design | plans/copy.md, the voice, rule 10: warmth comes from care and clarity, not jokes. |
| hide results | Hides the results screen behind a check mark and prints the numbers to the browser console. | off, on | none | to add | |
| smoothed burst | Smooths the burst line on the result chart; off shows each word's raw value. | off, on | No switch. | partial | The chart's dashed raw line is always averaged over three seconds (`stats/run-detail.js`). |
| animation frame limit | A cap on the animation frame rate. | a number | none | to add | |

## What to add, by how much a typist would notice

Each line ends with how hard it looks to add here, from the code.

1. **test modifiers** (to add). Large. There is no modifier layer. Word modifiers can hook into `decorate()` in `engine/wordpicker.js`, which already adds punctuation and numbers; look modifiers can be classes on `#tt-stage`. Each needs a reduced-motion version (plans/accessibility.md, item 14), the word filter still applies, and they are best built a few at a time.
2. **language** (partial). Large, mostly data. Each language needs a licensed word source (today's come from Tatoeba), an entry in `src/_data/languages.js`, word-filter coverage (`engine/wordfilter-langs.js`) and a typing font that covers its script (`engine/typing-fonts.js` records scripts). Right-to-left and input-method languages need engine work as well.
3. **theme** (partial). Medium. Presets are rows in `src/_data/themes.js`, and each must pass the contrast gate. Favorites are a list in preferences plus a star; the preset picker in Settings is a plain select, so a grid with stars is new interface.
4. **caps lock warning** (to add). Small. `getModifierState("CapsLock")` on a keydown, and one line above the text with a polite live region.
5. **settings command list** (to add). Large. There is no command line; `search.js` finds pages only. A settings palette is new work and must respect "Turn off the one-key shortcuts".
6. **keymap mode** (partial). Small. `viz/live-keyboard.js` already lights the next key; static is the same keyboard with no light, and react is a brief light on the pressed key from the keydown `engine/input-capture.js` already sees.
7. **layout** (partial). Medium per layout, mostly data: a row in `src/_data/layouts.js` and its key and finger map in `engine/layouts.js`, which emulation, the heatmap and the keyboard then share.
8. **typing speed unit** (to add). Medium to large. The arithmetic is trivial (cpm is wpm times 5), but "wpm" is written into the results card, stats, share cards, link previews, leaderboards and several gates, and CLAUDE.md says to write "wpm" after a number, so the copy guide changes too.
9. **key sound** (partial). Medium. New synthesized themes are small additions to `engine/sounds.js`; recorded switch sounds would need audio files and their licenses in THIRD-PARTY-NOTICES.md.
10. **live progress style** (partial). Small. `practice-boot.js` draws the timer and bar; mini and the 15-second flash are CSS and a timer check.
11. **live speed style** (partial). Small: a smaller variant of the existing readout, in CSS.
12. **pace cursor** (partial). Small. `paceTargetWpm` in `engine/pace-caret.js` already filters the profile's runs; last and daily are two more branches, and tag pb can use the result tags already stored on runs.
13. **repeated pace** (to add). Small. Repeat keeps the last text (`state._repeatTarget`); starting a `PaceCaret` at the last run's wpm is a few lines. Racing the last run key by key could reuse `share/ghost.js`.
14. **show average** (to add). Small. Runs in the profile hold wpm and accuracy, and `paceTargetWpm` already averages recent runs; showing it is one line near the timer.
15. **random theme** (to add). Small: pick from `src/_data/themes.js` (filtered by light, dark or favorites) and call `window.setTheme` after a run.
16. **custom background** (to add). Medium. A local image can live in IndexedDB and show through CSS. An image address would load from a web origin outside the site, which the privacy page would then have to say, and text contrast over a photo needs a scrim.
17. **colorful mode** (to add). Small: an attribute on `<html>` and CSS that colors the words with `--accent`.
18. **flip test colors** (to add). Small: CSS that swaps the colors of `.tt-char` and `.tt-char--correct`.
19. **highlight mode** (to add). Small to medium. The renderer wraps each word in `.tt-word`, so a class on the current word (and the next one to three) plus CSS covers it.
20. **smooth line scroll** (to add). Small. The renderer moves the three-line window with a transform on `.tt-text__inner`; a CSS transition there gives the slide, and base.css already cuts transitions under reduced motion.
21. **always show decimal places** (to add). Small. The card rounds with `Math.round`; the unrounded numbers are there.
22. **font family** (partial). Medium. More fonts are rows in `engine/typing-fonts.js`; loading a font file would need the FontFace API and local storage.
23. **auto switch theme** (partial). Small. The script in `base.njk` reads the system setting only when no theme is saved; a switch adds a `matchMedia` listener that picks from the light and dark pair `main.js` already keeps (`tt:theme-pair`).
24. **typed effect** (to add). Small: CSS on `.tt-char--correct` behind an attribute, like `data-caret-smooth`.
25. **tape mode** (partial). Small. The renderer eases the tape after each letter; a word choice moves its target only at spaces.
26. **quick end** (partial). Small. The engine finishes when the cursor passes the last character; an off choice would wait for a space after a wrong last word.
27. **freedom mode** (partial). Small. An off choice would refuse a backspace across a space into a word that is already right; the engine has `_wordClean()`.
28. **repeat quote on restart** (partial). Small: set `state._repeatTarget` on a quick restart in quote mode.
29. **live accuracy style** (partial). Small, as live speed style.
30. **live word burst style** (partial). Small. Per-word speeds are already in `engine.perWordWpm`, if the owner wants a per-word burst rather than the two-second one.
31. **indicate typos** (partial). Small: "both" is the existing below and replace styles together.
32. **show key tips** (partial). Small: a switch that hides the `.tt-keys` row, like the Hide UI body class.
33. **out of focus warning** (partial). Small. `#tt-stage` already carries `data-focused`; CSS can show a line while a run is going and focus is gone (blur never pauses a run here).
34. **minimum word burst** (partial). Small: flex scales the threshold by word length in `_judge()` in `engine/typing-engine.js`.
35. **delete on error** (to add). Medium. On a wrong key the engine can call `onBackspace()`, which already does one letter or a whole word; the keystroke log records backspaces, so replays stay true. Its interplay with difficulty and stop on error needs care.
36. **error sound** (partial). Small: let the error sound play with the key sound theme Off (`setSoundPrefs` in `engine/sounds.js`), and add a fourth sound.
37. **British spellings** (to add). Medium. A spelling table applied in `engine/wordpicker.js`, or a British list; the word filter applies.
38. **keymap style** (to add). Medium. `buildSvg` in `viz/live-keyboard.js` draws staggered rows from `layoutRows`; matrix and split are new geometry, and steno is another keyboard.
39. **keymap size** (to add). Small: a CSS scale on `#tt-live-keyboard`.
40. **keymap legend style** (to add). Small: label case, or no labels, in `buildSvg`.
41. **keymap keys** (to add). Small to medium: which rows `buildSvg` draws.
42. **keymap layout** (partial). Small: let the keyboard take its own layout instead of the Keyboard layout setting.
43. **reset settings** (to add). Small. `DEFAULT_SETTINGS` and `DEFAULT_PREFERENCES` in `profiles.js` are the defaults; one button puts them back and keeps the runs.
44. **import/export settings** (partial). Small. Presets (`pages/settings-personal.js`) already snapshot the settings; the same snapshot as a file would do.
45. **pace cursor style** (to add). Small: a class on `.tt-pace-caret`, like the cursor styles (`renderer.setCaretStyle`).
46. **timer color** (to add). Small: a CSS variable on the live row.
47. **timer opacity** (to add). Small: the same.
48. **tape margin** (to add). Small. The renderer places the tape cursor at a fixed `contW * 0.3`; a setting replaces the constant.
49. **show all lines** (partial). Small: put the existing `tt-text--full` class on word tests too.
50. **opposite shift mode** (to add). Medium. Needs `KeyboardEvent.code` (ShiftLeft, ShiftRight) passed through `engine/input-capture.js`, and each key's hand, which `fingerForKey` in `engine/layouts.js` gives.
51. **strict space** (partial). Nothing to add unless the owner wants a lenient default, where an early space is ignored.
52. **custom background filters** (to add). Small once a background exists: a CSS filter on the image layer.
53. **start graphs at zero** (partial). Small: `drawChart` in `stats/run-detail.js` sets the axis to start at 0; a switch would start it at the run's minimum.
54. **smoothed burst** (partial). Small: `run-detail.js` passes `smooth: 3` to `analyseRun`.
55. **layout cycling** (to add). Medium, after test modifiers: switching the emulation map mid-run in `engine/layout-emulation.js`.
56. **mixed languages** (to add). Medium, after test modifiers: the word picker would draw from several lists, and the font must cover every script chosen.
57. **hide extra letters** (partial). Not needed: the engine never inserts letters.
58. **composition display** (to add). Only with input-method languages, which come first.
59. **code unindent on backspace** (to add). Only with indented code passages, which do not exist here.
60. **animation frame limit** (to add). Small, little use: the pace cursor and the tape run on `requestAnimationFrame` and could be throttled.
61. **hide results** (to add). Small: hide the card and log the numbers to the console.

## Other settings GuerillaType offers

- Several profiles on one device, each with its own runs and settings, with a storage meter (Settings > Profile).
- Forgive errors: near misses and swapped neighbors are let through.
- Space skips words: a switch for jumping to the next word on a space.
- Ignore capitalization, and Skip punctuation.
- Allow forward typing past errors (off holds the cursor, as Stop on error, letter, does).
- Whitespace mark: none, bar or bullet for spaces.
- Reporting cadence: refresh the live numbers each word, each line or only at the end.
- Read the test aloud: what a screen reader says while you type.
- Turn off the one-key shortcuts (? and /).
- Buzz on a mistake, on phones that can.
- Auto-advance, one switch per kind of test (12), and "This device has a physical keyboard".
- Tap-to-type keyboard on phones.
- Finger colors on the on-screen keyboard, with the finger named under it.
- Ticker: a strip that pulses on each key, with a rolling five-second speed.
- Hide UI, and Hide the mode bar.
- Auto-scroll for long passages.
- The keyboard layout also drives the heatmap and finger stats, and there is a numpad layout for the numpad drills.
- Forget weak keys (resets adaptive practice), and Delete everything.
- Presets (eight slots, named by letter or by test) and result tags (up to 16 of a fixed 24), without an account.
- With accounts on: the Account card (sign-in, sync, a public profile that starts off, friends).
- Smaller touches: a contrast warning in the theme builder, a notice when a typing font lacks a word list's script, and a box to try a sound.

## Outside the settings page

The mode bar sits on the test page and is not counted above. It covers punctuation, numbers, time, words, quote, zen and your texts, plus adaptive, with custom lengths.

## GuerillaType's own counts on 2026-11-01

- Themes: 60. Typing fonts: 29. Key sound themes: 10. Keyboard layouts: 31. Languages: 21. Code word lists: 20. Word lists in all: 69. Cursor shapes: 8.
