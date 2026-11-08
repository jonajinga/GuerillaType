# Test modifiers: what other typing tests offer, and what this site does

The owner's decisions: plans/parity.md, section 2 (1 November 2026: a
modifier layer, a first set of eight original modifiers, a labeled run
that sets no test best, a reduced-motion version of each, the word
filter still applying) and section 12, item 9 (2 November 2026: the rest
of the parity with other typing tests, cycling layouts and mixed
languages included).

Where the list below comes from: the 48 test modifiers on the settings
page of the most configurable typing test studied (notes/settings-parity.md,
checked 1 November 2026), and what each does from its public site and the
one-line descriptions its settings page shows. That site is GPL-3.0: no
code, wording, CSS or data of its was read or copied, and its names for
the modifiers are not used here. Every modifier here is written fresh,
with names of our own (engine/modifiers.js).

The rules every entry was held to:

- Nothing crude. Nothing that flashes, strobes, shakes or spins: motion
  of that kind is a risk to people with photosensitive epilepsy or
  vestibular disorders, and a typing tutor gains nothing from it.
- No third-party content: the site's text is its own (word lists,
  quotes, poems, books) and stays so.
- A modifier must leave the run measurable: the engine, the speed, the
  words line a screen reader hears and the stats all read words and
  spaces.
- The word filter applies to every word a modifier makes, in the
  language of the list it came from.

## What this site has

Eighteen modifiers, in three kinds. A run with any of them in force is
labeled ("with backward, mirrored"), sets no test best (the reason
"modified"), and earns no speed achievement.

| Modifier | Kind | What it does | Motion |
|---|---|---|---|
| Backward | words | Each word spelled backward. | none |
| Random capitals | words | Any letter may be a capital. | none |
| Capitals | words | Every word starts with a capital. | none |
| More punctuation | words | Brackets, quotes, colons and other marks on about half the words. | none |
| Numbers mixed in | words | Years, times, prices, percentages, ordinals, fractions and ranges among the words. | none |
| Made-up words | words | Words built from the list's own letter pairs, none of them real. | none |
| Growing words | words | Each 25 words go from short to long. | none |
| Shrinking words | words | Each 25 words go from long to short. | none |
| A letter held back | words | No word uses the chosen letter, with or without an accent. | none |
| Mixed languages | words | Each word from one of two to four chosen lists, in turn. | none |
| Words fade | view | A word fades once the cursor has left it. | a 0.6 s fade; none with reduced motion |
| Next words hidden | view | Only the word you are on and 0 to 3 after it show. | none |
| One word at a time | view | Only the word you are on shows. | none |
| Mirrored | view | The text and its cursor, drawn right to left. | none |
| Upside down | view | The text and its cursor, drawn upside down. | none |
| Read ahead | view | Once you start, the word you are on (and up to two after it) hides. | none |
| Memory | view | The words show for 4 to 20 seconds, then hide. Word and quote tests. | a 0.4 s fade; none with reduced motion |
| Layout cycling | layout | The layout changes among two to four chosen layouts, every 5, 10 or 25 words or once a run: the key emulation, the on-screen keyboard and the caption follow. | none |

The words modifiers change timed and word tests, zen and adaptive
practice; a quote keeps its own words. The view and layout modifiers
change every test in the mode bar. Nothing changes a lesson, a drill, a
challenge, a book, a text of your own or a ranked run.

Pairs that cannot be on together (turning one on turns the other off,
and the page says so): growing and shrinking; one word at a time with
next words hidden, read ahead or memory; next words hidden with read
ahead or memory; read ahead with memory. Each of those pairs either
undoes itself or hides every word.

## Other typing tests' 48, one by one

| Elsewhere | Here | Why |
|---|---|---|
| Digits that spell a crude word | left out | A joke on a crude word spelled in digits. Numbers mixed in and the Numbers word list cover the number row. |
| Mirrored text | Mirrored | The same idea, written fresh. |
| Upside-down text | Upside down | The same idea. Mirrored and upside down together turn the text half a turn. |
| Swaying text | left out | The text sways all the time: a vestibular risk, and motion is not a skill. |
| Spinning text | left out | The text spins: the same reason. |
| Words spoken aloud, not shown | left out | Speaks the words through the browser's speech, whose voices differ by device and are missing on some. The screen reader setting "Read the test aloud" speaks each word for those who need it. |
| Words spoken aloud as well as shown | left out | The same reason as the row above. |
| Spinning letters | left out | Letters spin: motion for its own sake. |
| Arrow keys in place of letters | left out | Arrow keys type no characters, so the engine and the speed cannot read them. |
| Random capitals | Random capitals | Letters capitalized at random, about one in three. |
| Alternating case | left out | Alternating case is a mocking meme; Random capitals trains Shift the same way. |
| Capitalized words | Capitals | Every word starts with a capital. |
| A mirrored keyboard layout | left out | Needs a mirrored copy of every layout; Layout cycling covers moving between layouts. |
| Layouts that change during a run | Layout cycling | Two to four layouts of your choice, every 5, 10 or 25 words or once a run, through the site's own layout emulation and keyboard drawings. |
| Shaking text | left out | The text shakes: a vestibular and photosensitivity risk. |
| A moving background | left out | A moving background: decoration, and motion. |
| Random letter strings | Made-up words | Random letter strings teach little; made-up words built from the list's letter pairs read like the language and still make you read each letter. |
| Random symbol strings | More punctuation, in part | Random symbol strings are noise; More punctuation puts the symbol keys among real words. |
| Random special characters | More punctuation, in part | The same. |
| Only the current word shown | One word at a time | Only the word you are on. |
| One word shown ahead | Next words hidden | With one word shown after it. |
| Two words shown ahead | Next words hidden | With two. |
| Three words shown ahead | Next words hidden | With three. |
| The current word hidden once typing starts | Read ahead | The word you are on hides once you start. |
| The current and next word hidden | Read ahead | With the next word hidden too. |
| The current and next two words hidden | Read ahead | With the next two hidden too. |
| Words shown for a few seconds, then hidden | Memory | The words show for a few seconds, then hide, longer for more words. |
| No spaces | left out | Removes the spaces that the engine, the word count, the speed and a screen reader's words line all depend on. |
| Poems fetched from another service | left out | Fetches poems from a third-party service. The site has its own public-domain poems, under Library. |
| Articles fetched from another service | left out | Fetches text from a third-party service. The Library has whole books. |
| Words drawn for weak keys | left out | Adaptive practice in the mode bar already draws words for the keys that slow you down. |
| Made-up words in the language's letter patterns | Made-up words | The same idea, written fresh: each letter chosen by the two before it. |
| IPv4 addresses | left out | Addresses are a niche drill; Numbers mixed in puts the dot and the digits among words. |
| IPv6 addresses | left out | The same. |
| Binary digits | left out | Two keys only: no typing skill. |
| Hexadecimal digits | left out | A niche drill; the code word lists and Numbers mixed in cover digits and letters together. |
| Words weighted by frequency | left out | The lists are cut by frequency already: English 1k is the commonest thousand words. |
| Morse code | left out | Dots and dashes are not keyboard text. |
| A flickering scan-line screen | left out | A flickering scan-line screen: a photosensitivity risk. |
| Words spelled backward | Backward | Each word spelled backward. |
| Every letter doubled | left out | Doubling every letter doubles the keystrokes and trains nothing. |
| No capitals and no punctuation | left out | No capitals and no punctuation: the assists Ignore capitalization and Skip punctuation in Test rules do this. |
| Underscores for spaces | left out | Changes the space key the engine splits words on. |
| All capitals | left out | A Caps Lock exercise; Capitals and Random capitals train Shift. |
| Words from several languages | Mixed languages | Two to four word lists of your choice, a word from each in turn. |
| Sign-language letters | left out | Needs a third-party sign-language font. |
| Letters shifted by 13 | left out | Letters shifted by 13 make strings like random letter strings; Made-up words does that job better. |
| No restart or quit | left out | Takes away restart and end test. A run must always be easy to leave (no keyboard trap). |

Added here with no counterpart elsewhere: Growing words, Shrinking words
and A letter held back (to rest a finger, or to practice around a key).

## Where it lives

- engine/modifiers.js: the list, the clashes, the code a run, an address
  and a link carry ("backward.mirror", choices after an underscore), and
  the changes to the words.
- pages/practice-mods.js and css/partials/components/modifiers.css: the
  view, drawn from data-mods on the text; nothing changes a letter's
  room, so typing pays nothing for it.
- util/mods-pref.js: saving, for the dialog beside a test and the
  Modifiers group in Settings.
- The renderer marks the word the cursor is in and the words it has
  left, and measures a mirrored or upside-down text without its turn.
- Gate: scripts/check-modifiers.mjs (npm run modifiers).
