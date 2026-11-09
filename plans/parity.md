# Parity: the owner's decisions of 1 November 2026

The owner asked for parity with the settings of the most configurable
typing test we studied, and a test mode of our own, then answered a round
of questions. These are the decisions, in the order they were given. The
research behind them is in `notes/settings-parity.md` (79 settings of
that test: 15 the same here, 28 in part, 33 missing, 3 left out by
design), `notes/test-mode-proposal.md` (that test and a competitive quote
site, and a proposal for our own test) and `notes/stats-audit.md` (19
bugs and the enhancements).

Every rule in CLAUDE.md still holds: free for everyone, accounts optional,
nothing public by default, never copy another typing site or any GPL or AGPL code
(learn what a setting does, write every line fresh), Lucide icons only,
and every sentence true with accounts on and off.

## 1. Small settings (all four groups chosen)

1. **Readouts and basics.** A caps lock warning, on by default. Styles
   for the live time, speed and accuracy: text, bar, or a small corner
   version. The average of recent runs beside the timer. Reset settings
   to defaults (runs kept). Export and import settings as a file.
2. **Pace cursor.** Pace against the last run, today's average, or the
   best on a chosen tag, beside the existing choices; on Repeat, a pace
   cursor at the previous try's speed.
3. **How the text looks.** Smooth scrolling between lines, the current
   word highlighted, flipped colors, colorful words in the accent color,
   a typed-letter effect, and all lines shown on word tests. All off by
   default; reduced motion respected.
4. **Themes and keyboard.** Favorite themes with a star; a random theme
   after each run (any, light, dark or favorites); following the
   system's light or dark setting; on-screen keyboard modes that light
   each pressed key or show a static keyboard; a keyboard size.

## 2. Test modifiers

A modifier layer with a first set of eight original modifiers: four that
change the words (backward, random capitals, more punctuation, numbers
mixed in) and four that change the view (words fade after typing, the
next words hidden, one word at a time, a mirrored line). A run with a
modifier is labeled and sets no test best. Each has a reduced-motion
version. The word filter still applies.

## 3. Languages

Start with about twenty more languages in Latin and Cyrillic scripts,
then go as far as free licenses allow: every freely licensed language in
a left-to-right script, then right-to-left support (Arabic, Hebrew,
Persian, Urdu) and its languages. Chinese, Japanese and Korean wait for
input-method support, a separate project. Every source is credited, and
the word filter covers every language added.

Done on 2026-11-09 (branch task/languages-layouts): Slovenian, Albanian
and Bosnian, and right to left with Arabic, Hebrew, Persian and Urdu
(notes/wordlist-sources.md, section 9). Still open: Chinese, Japanese
and Korean with composition shown in the text, then the Indic scripts
and Thai.

## 4. Speed units

All five units, everywhere: wpm (the default), cpm, wps, cps and wph,
chosen in Settings and applied to every speed shown to the person: the
live readout, the results card, stats, history, CSV, achievements text,
leaderboards and pace settings. Stored runs stay in wpm underneath, so a
change of unit changes nothing recorded. A shared run shows in each
reader's own unit (wpm for a new visitor); the ready-made preview images
stay in wpm. CLAUDE.md's "write wpm after a number" becomes "write the
person's unit after a number, wpm by default", in the same change.

Built on 7 November 2026 (util/speed-unit.js, check-speed-units). The
run video stays in wpm, like the preview images and the share text: all
three are made for whoever reads them.

## 5. Themes

To about 190 presets, matching the largest theme lists elsewhere: about 130 new original
themes, each passing the contrast gate in every part of the page. A
theme grid with previews and stars replaces the select in Settings.

## 6. Medium extras (all four chosen)

Opposite-hand Shift; a wrong key that deletes itself (the letter, or the
word; off by default); British spelling for English word tests; the
on-screen keyboard drawn as a split board or an ortholinear grid.

**Done (7 November 2026, `task/input-extras`, with section 12's
highlighting of the next words), and how each was decided:**

- Opposite-hand Shift: a capital is a wrong key unless the Shift on the
  other hand from its letter was held, by the layout's finger map (the
  emulated layout under emulation); Caps Lock counts as wrong; only a
  physical keyboard is judged. It makes a test "strict", a rule level
  with its own bests, because it can only make a test harder; under
  expert or master it adds nothing (a wrong Shift is a wrong key there),
  and an assist makes the test assisted as always. The card counts the
  capitals that used the wrong Shift.
- Delete on error: the wrong key is counted, then erased (the letter, or
  the word typed so far) and logged as a backspace, so a replay agrees.
  It changes no rule level: like Stop on error, it changes how a mistake
  is put right, not what counts as one. Forgive errors and Space skips
  words do nothing while it is on, as under Stop on error, Letter.
- British spelling: from VarCon (permissive licence, credited), only
  words whose spelling does not depend on their meaning. Part of the
  setup ("b" in the extras), so a British test keeps its own bests.

## 7. The test mode

A test is a timed, word or quote run whose setup is fixed before the
first key: length, word list, punctuation, numbers, rules and keyboard
layout. Zen, adaptive, lessons, drills, challenges, books, your texts,
poems, idioms, parables and games are practice and never set a test
best.

1. **When a best counts.** A test sets a best only when it reaches its
   own end and lasts at least 15 seconds or 10 words. A test ended early
   is saved to history, sets no best and earns no speed achievement.
2. **Pause and idle.** Pause stays. A paused test, or a timed test whose
   last 5 seconds had no keystroke, is saved and sets no best; the card
   says why and shows the idle time.
3. **What splits a best.** Every rule level keeps its own bests:
   standard, assisted (forgive errors, ignore capitals, skip
   punctuation, space skips words and the like), expert and master.
4. **Layouts.** Each keyboard layout keeps its own bests.
5. **Repeats and shared tests.** A Repeat and "Type this test" from a
   link are saved and marked, and set no test best (a quote's own best
   can still be set on a repeat).
6. **Zen and adaptive** stay in the mode bar, after a divider.
7. **Old bests.** Removed for everyone; bests start fresh. The inbox
   says why, in plain words, when it ships.
8. **No ratings or points** for now (difficulty ratings or
   performance points, as competitive quote sites have).
9. Taken as recommended: the address carries the word list and the
   extras, never the rules; one badge, "New personal best", for this
   setup; the rule levels are named standard, assisted, expert and
   master, in a dialog titled "Test rules".

## 8. Command line

Inside Search (Ctrl K, or /): it also finds settings and actions, and
typing "dark", "font", "tape" or "punctuation" offers to change it on the
spot. It respects "Turn off the one-key shortcuts".

Built on 7 November 2026: `src/assets/js/command-line.js`, with its index
`/data/commands.json`, read at build time from the built Settings page
and mode bar (`scripts/lib/command-index.mjs`) and the defaults and search
words in `src/assets/js/util/settings-meta.js`. Gate: `npm run
command-line`.

## 9. Stats

A summary at the top (today's runs and minutes, recent average speed and
accuracy, current and longest streak) with each report folded into a
section you open; one run list, where any run opens into its card with
chart, words and Share; a daily goal ring; "Practice these keys" beside
the slowest keys; and every recommendation in notes/stats-audit.md.

## 10. Look and sound

More built-in key sounds, made in the browser. Recorded key sounds under
free licenses, credited in THIRD-PARTY-NOTICES.md. A set of background
images the site may use (public domain or freely licensed, credited),
with a dimming layer so text keeps its contrast; no image addresses
from other sites.

## 11. Navigation, contents and the test's menu (decided 1 November 2026, evening)

1. **Sticky contents for Stats and Settings**: one shared component. Wide
   screens: a sticky sidebar listing the sections, the one in view marked,
   keyboard and screen reader friendly (Settings keeps its search box in
   it). Phones: a slim bar under the header with a Sections button that
   opens a sheet of the sections. Settings already works this way; Stats
   gains the same, and both use the one component.
   **Built on 1 November** (task/nav-contents): `partials/contents.njk`,
   `assets/js/contents.js` and `css/partials/pages/contents.css`, with
   Settings' search and Show only changed in its two slots. The phone's
   list is a sheet (a modal dialog) that names the section in view on its
   button; a section chosen stays marked until the page is moved; a
   section named in the address lands clear of the header while the
   stats charts fill in. Gate: `check-contents` (`npm run contents`).
2. **The Learn tab opens a sheet**, like Library's: Next lesson, Lessons,
   Drills, Challenges and Games. Games move from Practice to Learn in every
   menu (the header's menus, the phone menu, search), so no link appears
   twice.
   **Built on 1 November** (task/nav-contents): plans/navigation.md,
   section 13.
3. **Pause and End test on a phone**: while a run is going, the mode
   button in the header gives way to Pause and End test beside Restart.
   Before and after a run the header is as now. Nothing on the page moves.
4. **The "How this works" help window goes.** More links to the guide in
   its place, and the "?" key opens a short list of keyboard shortcuts.
5. **Quick settings in the test's "…" menu**: a group whose items each open
   a small list in place, so the menu stays short: Theme (light and dark,
   favorites, More themes), Background picture (with dimming), Key sound
   (with volume and a sample), Typing font and size (popular fonts, More
   fonts), Live readouts (speed, accuracy, recent average, and their
   style), On-screen keyboard (on or off, and its mode), How the text looks
   (highlight word, flipped colors, colorful words, smooth lines), and Pace
   cursor (off, best, last run, today's average, a set speed). Each writes
   the same profile setting as Settings, so the two cannot disagree.

Items 3, 4 and 5 were built on `task/practice-menu` (1 November 2026):
the header's Pause and End test, the guide in More with a short list of
shortcuts on "?", and Quick settings, whose choices go through the code
Settings uses (util/pref-write.js, util/theme-choose.js). Quick settings
is not in the menu during a run, so nothing moves under the typist.
`check-quick-menu` pins all three. Items 1 and 2 are still to do.

## 12. The owner's decisions of 2 November 2026

1. **Test rules in practice.** The fail rules (minimum speed, accuracy
   and burst, expert and master) apply to tests only by default, and a
   person can turn them on for other kinds of practice. Assists and
   display choices keep applying everywhere.
2. **Read mode.** Both: a reader view from item and book pages, with
   "Type from here" on each paragraph, and a Read toggle on the typing
   page that keeps the spot. A separate read mark remembers the place
   and marks items read, apart from typed; reading never counts as typed.
3. **Cursor.** More shapes, a cursor color, blink choices, thickness and
   height, and parity with three other typing sites (no emoji
   cursors).
4. **Pictures and sounds.** As many as free sources allow, quality first.
5. **Word lists.** A list that does not meet the "proven and high
   quality" bar is rebuilt from a proven source with a usable license,
   or else taken off the site until one is found. Progress is kept.
6. **Books.** Any book that is not ready is a draft and is not on the
   live site. **Parables** are complete, from named public-domain
   editions. **Settings** loads faster, and every setting is checked.
7. **Results card.** It arrives gently and cannot be pressed by keys or
   taps meant for the text.
8. **Word effects.** A choice of what happens when a word is finished:
   keep, fade, hide, dots, burn, explode and the like (the typed-word
   effects other typing tests have, plus the owner's burn and explode). Reduced motion
   falls back to a fade. **Random background** after each run, like the
   random theme.
9. **The rest of the settings parity, after the current work lands:** test
   modifiers (with cycling layouts and mixed languages); speed units
   everywhere and a command line inside Search; input extras (opposite-
   hand Shift, delete on error, British spelling, highlighting the next
   one to three words); look extras (keyboard shapes, key label style
   and how many keys, timer color and faintness, decimals on the card,
   graphs from zero, the cursor's place in tape mode).
10. **Your own picture** as a background, from a file on the device,
    kept in the browser only (never uploaded or synced), with dimming,
    blur, brightness, saturation and opacity.
11. **On-screen keyboard on phones.** It shows on phones too, small if it
    must; it draws every layout the site offers (Dvorak and its
    variants, Colemak and the rest, and the language layouts); and it can
    be used to type, in place of the phone's own keyboard, so a person can
    practice a layout their system keyboard does not have. Opt-in.
12. **Parables.** Every parable is the whole fable from a named
    public-domain edition. "The Blackamoor" stays held back.
13. **ShareAlike for word data.** Allowed, credited: a list built from a
    CC BY-SA source is marked CC BY-SA and credited on its page, in
    THIRD-PARTY-NOTICES.md and on /license/. NonCommercial, NoDerivatives,
    GPL and AGPL stay refused, and code is unaffected. This lets proven
    sources such as wordfreq rebuild weak lists instead of hiding them.

