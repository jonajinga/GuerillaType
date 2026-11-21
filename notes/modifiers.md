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

The rules every entry was held to (the owner's decision of 9 November
2026, which replaced the stricter first set: "build every one that does
not break a house rule"):

- Nothing crude.
- Nothing that flashes or strobes. Motion (swaying, turning or shaking
  text, turning letters, a moving background) only when chosen, under a
  warning in its group, and never while the device asks for reduced
  motion.
- No third-party content that cannot be licensed. The site's own texts
  (word lists, poems) are fine, and so is Wikipedia, under CC BY-SA with
  its credit, through the relay the Wikipedia page already uses.
- The run stays measurable: the engine, the speed and the stats still
  read the keys typed.
- The word filter applies to every word a modifier makes from a list,
  in the language of the list it came from. A poem or an article is
  typed as written, as in the library.

## What this site has

Fifty-five modifiers, in six kinds: the words, the view, motion,
listening, the keys and the run. Eighteen came first (1 and 2 November
2026); thirty on 9 November 2026; seven more in release 111 (21
November 2026, "Added for release 111" below). A run with any of them in
force is labeled ("with backward, mirrored"), sets no test best (the
reason "modified"), and earns no speed achievement.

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
| All capitals | All capitals | Built. |
| Alternating case | Alternating case | Written fresh, about the letters, not about anyone. |
| No capitals or marks | words | Small letters only, punctuation taken off. | none |
| Every letter twice | words | cat is ccaatt. | none |
| Letters shifted by 13 | Letters shifted by 13 | Built; the filter reads each new word. |
| Morse code | Morse code | Dots and hyphens are keys; letters joined by a slash. |
| Common words more often | words | The list's commonest words far more often (rank r at about 1 in r). | none |
| Weak keys | words | Adaptive practice's own draw, in any test. | none |
| Random letters | words | Strings of the list's own letters; the filter reads each. | none |
| Random symbols | words | Strings of the symbol keys. | none |
| Random characters | words | Strings of any printable key. | none |
| Binary | words | 0 and 1. | none |
| Hexadecimal | words | 0 to 9 and a to f, now and then with 0x. | none |
| IPv4 addresses | IPv4 addresses | Built. |
| IPv6 addresses | IPv6 addresses | Built, with the short forms. |
| Arrow keys | words | Strings of arrows; each arrow key types its arrow. | none |
| Poems | words | The library's public-domain poems, word by word, credited under the text. | none |
| Wikipedia | words | A vital article through this site's Wikipedia relay, word by word, credited with CC BY-SA 4.0. | none |
| Scan lines | view | Faint lines and a glow; nothing flickers. | none |
| Swaying text | Swaying text | Built 9 November 2026 under the motion warning, off by default, still with reduced motion. |
| Turning text | motion | A full turn every 30 seconds. | yes; none with reduced motion |
| Shaking text | Shaking text | A small tremble, no flashing, under the motion warning, still with reduced motion. |
| Turning letters | motion | Untyped letters turn in place. | yes; none with reduced motion |
| A moving background | A moving background | Soft drifting bands, under the motion warning, still with reduced motion. |
| Hear each word | listen | The browser's speech says each word as the cursor reaches it. | none |
| Listen only | listen | The same, and a letter shows only once typed. | none |
| Mirrored keys | layout | Each key of the number row and the three letter rows types the key across from it. | none |
| No spaces | No spaces | The spaces stay in the text for the engine and a screen reader, and are passed for you as a sign no key types is, so the run stays measurable. |
| Underscores for spaces | Underscores for spaces | The space stays in the text; the underscore key types it. |
| No restart | run | Restart does nothing during a run; Esc and End test still end it. | none |
| Letters in reverse | view | Each word drawn with its letters in reverse order; typed as spelled. | none |
| Shuffled letters | view | The letters after the first drawn out of order; typed as spelled. | none |
| Missing letters | view | One letter of most words a blank until typed. | none |
| Every other word hidden | view | Every second word hidden until the cursor reaches it. | none |
| Blurred words ahead | view | Every word after the one you are on blurred until you reach it. | none |
| Breathing text | motion | The text grows and shrinks a little, over 8 seconds. | yes; none with reduced motion |
| Wavy letters | motion | Untyped letters rise and fall in a slow wave. | yes; none with reduced motion |

Pairs that cannot be on together also include: any two that make all
of a test's words (random letters, symbols, characters, binary, hex,
the two addresses, arrows, poems, Wikipedia, weak keys, common words
more often), each of those with made-up words, mixed languages or a
letter held back; any two that decide every letter's case; Morse code
with anything that changes case, marks or numbers; hear each word with
listen only; no spaces with underscores; mirrored keys with layout
cycling; swaying, turning and shaking text with one another; and the
pairs of release 111 (below).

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
| Digits that spell a crude word | left out | A joke on a crude word spelled in digits: the house rule against crude jokes. Numbers mixed in and the Numbers word list cover the number row. |
| Mirrored text | Mirrored | The same idea, written fresh. |
| Upside-down text | Upside down | The same idea. Mirrored and upside down together turn the text half a turn. |
| Swaying text | Swaying text | Built 9 November 2026 under the motion warning, off by default, still with reduced motion. |
| Spinning text | Turning text | The same: a slow full turn, under the motion warning, still with reduced motion. |
| Words spoken aloud, not shown | Listen only | The browser's own speech; a browser that cannot speak says so in the caption. |
| Words spoken aloud as well as shown | Hear each word | The same, with the words shown. |
| Spinning letters | Turning letters | Under the motion warning, still with reduced motion. |
| Arrow keys in place of letters | Arrow keys | The arrow keys type arrow characters, so the engine reads them as any key. |
| Random capitals | Random capitals | Letters capitalized at random, about one in three. |
| Alternating case | Alternating case | Written fresh, about the letters, not about anyone. |
| Capitalized words | Capitals | Every word starts with a capital. |
| A mirrored keyboard layout | Mirrored keys | Each key types the key across from it, on the layout in use, through the site's own layout emulation. |
| Layouts that change during a run | Layout cycling | Two to four layouts of your choice, every 5, 10 or 25 words or once a run, through the site's own layout emulation and keyboard drawings. |
| Shaking text | Shaking text | A small tremble, no flashing, under the motion warning, still with reduced motion. |
| A moving background | A moving background | Soft drifting bands, under the motion warning, still with reduced motion. |
| Random letter strings | Random letters | Built as well as Made-up words: strings of the list's own letters, read by the word filter. |
| Random symbol strings | Random symbols | Built 9 November 2026; More punctuation still puts the marks among real words. |
| Random special characters | Random characters | Any printable key. |
| Only the current word shown | One word at a time | Only the word you are on. |
| One word shown ahead | Next words hidden | With one word shown after it. |
| Two words shown ahead | Next words hidden | With two. |
| Three words shown ahead | Next words hidden | With three. |
| The current word hidden once typing starts | Read ahead | The word you are on hides once you start. |
| The current and next word hidden | Read ahead | With the next word hidden too. |
| The current and next two words hidden | Read ahead | With the next two hidden too. |
| Words shown for a few seconds, then hidden | Memory | The words show for a few seconds, then hide, longer for more words. |
| No spaces | No spaces | The spaces stay in the text for the engine and a screen reader, and are passed for you as a sign no key types is, so the run stays measurable. |
| Poems fetched from another service | Poems | The site's own public-domain poems in place of another service's. |
| Articles fetched from another service | Wikipedia | Through this site's Wikipedia relay, credited under CC BY-SA 4.0, as on the Wikipedia page. |
| Words drawn for weak keys | Weak keys | Adaptive practice's own draw, in any test. |
| Made-up words in the language's letter patterns | Made-up words | The same idea, written fresh: each letter chosen by the two before it. |
| IPv4 addresses | IPv4 addresses | Built. |
| IPv6 addresses | IPv6 addresses | Built, with the short forms. |
| Binary digits | Binary | Built. |
| Hexadecimal digits | Hexadecimal | Built. |
| Words weighted by frequency | Common words more often | The lists are in order of use, so a word's chance falls with its place. |
| Morse code | Morse code | Dots and hyphens are keys; letters joined by a slash. |
| A flickering scan-line screen | Scan lines | The look without the flicker: a flicker is a photosensitivity risk, so it is left out. |
| Words spelled backward | Backward | Each word spelled backward. |
| Every letter doubled | Every letter twice | Built. |
| No capitals and no punctuation | No capitals or marks | Built, beside the assists that ignore them. |
| Underscores for spaces | Underscores for spaces | The space stays in the text; the underscore key types it. |
| All capitals | All capitals | Built. |
| Words from several languages | Mixed languages | Two to four word lists of your choice, a word from each in turn. |
| Sign-language letters | left out | Needs a fingerspelling font, and none was found under a license that allows it to be shipped (OFL, Apache, CC0, CC BY or public domain): the house rule on third-party content. |
| Letters shifted by 13 | Letters shifted by 13 | Built; the filter reads each new word. |
| No restart or quit | No restart | Restart is refused during a run; Esc and End test still end it, because a run must always be easy to leave (no keyboard trap). |

Added here with no counterpart elsewhere: Growing words, Shrinking words
and A letter held back (to rest a finger, or to practice around a key).

## Added for release 111

Seven more, asked for on 21 November 2026 and written fresh from a
one-line idea each, not from any other site's code or wording. None
changes the words to type: each changes only how they are drawn, so the
engine judges the real word, a screen reader's line of words names it,
and a run with any of them is labeled and sets no best like every other
modifier. Each is CSS on data-mods (css/partials/components/modifiers.css).

- **Letters in reverse** (view). A word is a row of flex items drawn in
  reverse (`flex-direction: row-reverse`), its space kept at its end.
  Unlike Backward, which spells the word backward, the word is typed the
  right way round, so the cursor walks right to left through it.
- **Shuffled letters** (view). The first letter stays; the next fifteen
  take places from one of two fixed tables (`order`), the second for
  every other word, so a word looks the same each time. No random draw
  per keystroke and no script: the page and the engine keep the real
  order. Clashes with Letters in reverse.
- **Missing letters** (view). The second, fourth or third letter of a
  word, in turn by word, has no color and an underline until it is
  typed. A word too short for its turn shows whole.
- **Every other word hidden** (view). The even words of a text, by
  `:nth-child(even of .tt-word)`, until the cursor reaches each. Needs
  the renderer's word marks. Clashes with One word at a time and Listen
  only.
- **Blurred words ahead** (view). A blur on every word after the one you
  are on. Needs the word marks. Clashes with One word at a time, Next
  words hidden and Listen only.
- **Breathing text** (motion). The text box scales between 1 and 1.035
  over 8 seconds. Clashes with swaying, turning and shaking text and a
  moving background, which each animate the text box too.
- **Wavy letters** (motion). Each untyped letter lifts .14 em and back
  over 2.4 seconds, four phases along a word. Clashes with Turning
  letters.

Letters in reverse, shuffled letters and missing letters also clash
with Listen only, which shows a letter only once it is typed.

Reduced motion: the three that hide or blur do it at once, with no
transition; breathing text and wavy letters stand still. Nothing
flashes. The ideas left out: "memory" (Memory is here already),
"backwards" typed as spelled (Letters in reverse), "random case" (Random
capitals), "spotlight" (One word at a time) and "sway" (Swaying text)
were here under those names.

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
