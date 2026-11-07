# Test modifiers: MonkeyType's funbox, and what this site does

The owner's decisions: plans/parity.md, section 2 (1 November 2026: a
modifier layer, a first set of eight original modifiers, a labeled run
that sets no test best, a reduced-motion version of each, the word
filter still applying) and section 12, item 9 (2 November 2026: the rest
of MonkeyType parity, cycling layouts and mixed languages included).

Where MonkeyType's list comes from: the 48 funbox names on its settings
page (notes/monkeytype-settings-parity.md, checked 1 November 2026),
and what each does from its public site and the one-line descriptions
the settings page shows. MonkeyType is GPL-3.0: no code, wording, CSS or
data of its was read or copied. Every modifier here is written fresh,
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

## MonkeyType's 48, one by one

| Funbox | Here | Why |
|---|---|---|
| `58008` | left out | A joke on a crude word spelled in digits. Numbers mixed in and the Numbers word list cover the number row. |
| `mirror` | Mirrored | The same idea, written fresh. |
| `upside down` | Upside down | The same idea. Mirrored and upside down together turn the text half a turn. |
| `nausea` | left out | The text sways all the time: a vestibular risk, and motion is not a skill. |
| `round round baby` | left out | The text spins: the same reason. |
| `simon says` | left out | Speaks the words through the browser's speech, whose voices differ by device and are missing on some. The screen reader setting "Read the test aloud" speaks each word for those who need it. |
| `tts` | left out | The same reason as simon says. |
| `choo choo` | left out | Letters spin: motion for its own sake. |
| `arrows` | left out | Arrow keys type no characters, so the engine and the speed cannot read them. |
| `rAnDoMcAsE` | Random capitals | Letters capitalized at random, about one in three. |
| `sPoNgEcAsE` | left out | Alternating case is a mocking meme; Random capitals trains Shift the same way. |
| `capitals` | Capitals | Every word starts with a capital. |
| `layout mirror` | left out | Needs a mirrored copy of every layout; Layout cycling covers moving between layouts. |
| `layoutfluid` | Layout cycling | Two to four layouts of your choice, every 5, 10 or 25 words or once a run, through the site's own layout emulation and keyboard drawings. |
| `earthquake` | left out | The text shakes: a vestibular and photosensitivity risk. |
| `space balls` | left out | A moving background: decoration, and motion. |
| `gibberish` | Made-up words | Random letter strings teach little; made-up words built from the list's letter pairs read like the language and still make you read each letter. |
| `ascii` | More punctuation, in part | Random symbol strings are noise; More punctuation puts the symbol keys among real words. |
| `specials` | More punctuation, in part | The same. |
| `plus zero` | One word at a time | Only the word you are on. |
| `plus one` | Next words hidden | With one word shown after it. |
| `plus two` | Next words hidden | With two. |
| `plus three` | Next words hidden | With three. |
| `read ahead easy` | Read ahead | The word you are on hides once you start. |
| `read ahead` | Read ahead | With the next word hidden too. |
| `read ahead hard` | Read ahead | With the next two hidden too. |
| `memory` | Memory | The words show for a few seconds, then hide, longer for more words. |
| `nospace` | left out | Removes the spaces that the engine, the word count, the speed and a screen reader's words line all depend on. |
| `poetry` | left out | Fetches poems from a third-party service. The site has its own public-domain poems, under Library. |
| `wikipedia` | left out | Fetches text from a third-party service. The Library has whole books. |
| `weakspot` | left out | Adaptive practice in the mode bar already draws words for the keys that slow you down. |
| `pseudolang` | Made-up words | The same idea, written fresh: each letter chosen by the two before it. |
| `IPv4` | left out | Addresses are a niche drill; Numbers mixed in puts the dot and the digits among words. |
| `IPv6` | left out | The same. |
| `binary` | left out | Two keys only: no typing skill. |
| `hexadecimal` | left out | A niche drill; the code word lists and Numbers mixed in cover digits and letters together. |
| `zipf` | left out | The lists are cut by frequency already: English 1k is the commonest thousand words. |
| `morse` | left out | Dots and dashes are not keyboard text. |
| `crt` | left out | A flickering scan-line screen: a photosensitivity risk. |
| `backwards` | Backward | Each word spelled backward. |
| `ddoouubblleedd` | left out | Doubling every letter doubles the keystrokes and trains nothing. |
| `instant messaging` | left out | No capitals and no punctuation: the assists Ignore capitalization and Skip punctuation in Test rules do this. |
| `underscore_spaces` | left out | Changes the space key the engine splits words on. |
| `ALL CAPS` | left out | A Caps Lock exercise; Capitals and Random capitals train Shift. |
| `polyglot` | Mixed languages | Two to four word lists of your choice, a word from each in turn. |
| `asl` | left out | Needs a third-party sign-language font. |
| `rot13` | left out | Letters shifted by 13 make strings like gibberish; Made-up words does that job better. |
| `no quit` | left out | Takes away restart and end test. A run must always be easy to leave (no keyboard trap). |

Added here with no funbox of their own: Growing words, Shrinking words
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
