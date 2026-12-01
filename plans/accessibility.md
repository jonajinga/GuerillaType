# Accessibility plan

A typing tutor is used by people who are learning to use a keyboard, and many of them type because other ways of writing are harder for them. The site should be the one a blind student, a person with a tremor, or someone who cannot use a mouse would recommend to a friend. Today it is not, and parts of it shut such people out entirely.

## Where things stand

The survey of 15 October 2026 read the code and checked color contrast in all sixty themes. It found a solid base and some serious failures.

**What is already good.** Every page has a language attribute, a skip link and proper landmarks, and the viewport allows zoom. Dialogs use the browser's native modal element, which traps and returns focus. A wrong key is shown by color and by an underline, not by color alone, and error sounds give a second channel. The results card and its chart work by keyboard and are covered by gates. The CSS stops transitions and the caret blink for people who ask for reduced motion. There are high-contrast light and dark themes, a theme builder that warns about low contrast, and good typing fonts for low vision and dyslexia (Atkinson Hyperlegible, Lexend, Intel One Mono, or a font installed on the device), with text size from 1.2 to 3.2 rem and line width from 40 to 120 characters.

**What fails, worst first.**

1. **The home page traps keyboard users.** The 15-second sprint starts as the page loads and takes focus. The input swallows Tab and Shift+Tab, and Escape does nothing before a run starts, so a keyboard user cannot leave without typing the whole sprint or reaching for a mouse. The practice page does the same, except that Escape ends the run. On both pages the skip link is never reached. (`home-boot.js:210-214`, `typing-engine.js:243-261`, `input-capture.js:180-197`, `practice-boot.js:1164-1178`.) This fails the standard's most basic level (WCAG 2.1.2, Level A).
2. **A screen reader cannot use the typing test.** The input is named only "Typing input" and is not tied to the text. Every keystroke is canceled, so nothing is ever read back. The live speed readout is rewritten on every animation frame inside a live region. The prompts "Press Enter to restart" and "Click or press a key to focus" exist only as CSS decoration. The practice page has no heading at all.
3. **The closed menu drawer stays in the Tab order.** About twenty invisible controls come before the main content on every page (`nav.css:435-448`, `hamburger-panel.njk:21`).
4. **The 35 switches in Settings have no accessible name and no visible focus** (`settings.njk`, `forms.css:9`).
5. **File uploads cannot be done by keyboard**, on the custom text page and for Import in Settings.
6. **In 13 of the 60 themes, typed text looks the same as text still to type.** In Tokyo Night Day the two colors differ by one step in one channel (1.00:1). Solarized, Everforest, Material Lighter and eight others are close behind.
7. **On the practice page the typing input takes arrow keys from menus and the theme picker.**
8. **The home page heading changes a word every four seconds and announces each change**, with no way to pause it (WCAG 2.2.2).
9. **Text fields lose their focus ring**, because `forms.css:4` removes it after `base.css` adds it.
10. **Changing a dropdown changes the page.** The profile select reloads on every arrow key under Windows, and the word-list select restarts the run (WCAG 3.2.2).
11. **Status colors used as text fall below 4.5:1** in many themes: red in 24, green and amber in 14, the accent in 10.
12. **Tooltips cannot be dismissed with Escape or hovered** (WCAG 1.4.13).
13. **Alt and Option shortcuts are captured everywhere.** On a Mac, Option+U and Option+E are how accents are typed, and on the Polish Pro layout Option+L types ł; during a test these navigate away. The `?` shortcut cannot be turned off (WCAG 2.1.4).
14. **Reduced motion is not honored in scripts**: several smooth scrolls, the tape-mode slide and every game ignore it.
15. **Menus, tabs and search misuse ARIA roles**, and several states are shown by a CSS class alone.
16. **Messages can be missed**: live regions are revealed at the same moment their text is set, and error toasts vanish after 2.4 seconds.
17. **Forms**: the sign-in email error is not tied to its field; the contact form does not mark required fields.
18. **Stats charts have no text alternative**, apart from the history table and the run detail.
19. **Small text**: about 170 font sizes below 12.8 px, against a 14 px floor in the tokens. The features page claims 44-pixel targets, a focus ring on every element, reduced motion everywhere and "Tested with WAVE"; several of these are untrue.

Not yet checked in a real browser: Windows High Contrast (there are no rules for it, so the caret, the switches and typing progress probably vanish), zoom at 400 percent, and how Escape interacts with screen-reader modes.

## The standard

- **WCAG 2.2 at level AA on every page**, with no exceptions, checked by machine on every build and by hand with real screen readers before launch.
- **Level AAA where it is cheap**: 7:1 contrast in the high-contrast themes, 44-pixel targets, no time limit that cannot be turned off.
- **A typing test a blind person can use and enjoy.** Few typing sites manage this. From general knowledge, not checked today: the two biggest school typing curricula both advertise screen-reader support for their lessons, and both are aimed at schools that must provide it. GuerillaType should match them in lessons and go further in tests and practice.
- **Usable with any one input**: keyboard only, a switch, voice control, or a pointer with the on-screen keyboard.
- **Comfortable for low vision and dyslexia**: every theme legible, text spacing adjustable, nothing that relies on color alone, and Windows High Contrast fully supported.

## The work

### Phase 1. Stop locking people out

This phase fixes every Level A failure and the worst AA ones. It is small, and it should ship first.

1. **A new focus model for the typing surface.** Do not move focus on page load. The page already routes key presses to the hidden input (`input-capture.js:79-115`), so typing can start without focus being taken. Capture only printable keys, never Tab, never arrow keys, and never while focus is in a menu, dialog, form field or the theme picker. Let Tab and Escape leave the input whenever no run is in progress, and let Escape leave it during a run as well. The first Tab on any page reaches the skip link.
2. **Make the closed drawer inert** (the `inert` attribute, or `visibility:hidden` when closed).
3. **Give each switch its name and a focus ring.** Put the visible text inside the label, and add a `:focus-visible` style to the track.
4. **Restore the focus ring on text fields**, and remove the rule in `forms.css` that hides it.
5. **Make both file inputs reachable**: a real button that opens the file picker, beside the drop zone.
6. **Stop the home heading announcing itself.** Take the live region off, and either stop the rotation after one cycle or add a pause button.
7. **Stop dropdowns acting on change.** The profile select gets a Switch button; the word-list select applies on Enter or when it closes.
8. **Make shortcuts safe.** Never treat Option+letter as a shortcut on a Mac, never take Alt+letter while a run is in progress, and add a setting that turns single-key shortcuts off.
9. **Correct the features page** so that it claims nothing the site does not do.

New gate, `check-keyboard-paths`: on every template, Tab from page load reaches the skip link first, then the header, then the main content; no closed panel takes focus; Escape and Tab leave the typing surface; arrow keys work in the megamenu and the theme picker on the practice page.

### Phase 2. A typing test for screen readers

1. **Tie the input to the text.** A visually hidden element holds the current word and the next one, and the input points to it with `aria-describedby`. Moving to a new word updates it.
2. **Speak what matters, and only that.** A setting, "Read the test aloud", offers three levels: each word as you reach it; each word plus every mistake; or nothing during the run and the results at the end. The live speed readout stays silent during a run in every mode.
3. **Announce the start and the end.** "Test started, 30 seconds." "Test finished: 54 words per minute, 97 percent accuracy." The results card's heading takes focus.
4. **Move every prompt out of CSS** and into the page, so that it can be read.
5. **Mark the language** of non-English word lists with a `lang` attribute, so that a screen reader pronounces them correctly.
6. **Give the practice page a real heading** that names the test ("Timed test, 30 seconds"), and a title that does the same.
7. **Make lessons say what to do**: the lesson title, its new keys and which fingers type them, read before the run begins. This joins up with the lessons plan.

Test by hand with NVDA and JAWS on Windows, VoiceOver on macOS and iOS, and TalkBack on Android. Write down what each one says on a short test, a lesson and a game, and keep the notes in `notes/`.

**Done on 17 October 2026, apart from the hand tests.** Items 1 to 7 are built in `a11y/test-reader.js` and wired into the practice page and the home page's sprint. The setting is in Settings, under Screen reader, and each word is the default. Two live regions that would have spoken during a run were also silenced: the live numbers and the on-screen keyboard's finger line. New gate, `check-screen-reader` (`npm run screen-reader`, 46 checks). The hand tests are still to do; `notes/screen-reader-hand-tests.md` says what to try and what each step should say.

### Phase 3. Themes, contrast and comfort

1. **Extend the theme gate** (`check-themes.mjs`) so that every theme must have:
   - at least 3:1 between typed and untyped text, with no theme allowed to make them look alike;
   - 4.5:1 for any status color used as text;
   - 3:1 for the focus ring against every background it appears on;
   - 4.5:1 for text on accent, error and focus fills.

   Fix the 13 themes with indistinguishable text and the others the gate catches. This shares the on-color tokens with the design plan.
2. **Support Windows High Contrast.** Add a `forced-colors` stylesheet: draw the caret with a border, show untyped text in the system's gray text color, give switches a visible on and off state, and keep every focus ring. The cursor part is done (2 November): in forced colors the cursor keeps its shape in the system's highlight color, a filled shape becomes an outline, and the pace cursor takes the system's gray (`check-cursor-options` I). The rest is still to do.
3. **Honor a request for more contrast.** When a person's system asks for it (`prefers-contrast: more`) and they have not chosen a theme, use the high-contrast theme.
4. **Route every scripted scroll through one helper** that respects reduced motion, and give the tape slide and every game a reduced-motion version.
5. **Set a text floor.** No text below 13 px anywhere, and no text meant for reading below 16 px. Bring the 170 small sizes up to it, and add the floor to the design plan's lint.
6. **Add comfort settings**: line spacing, letter spacing and word spacing on the typing surface; a switch that stops the caret blinking (done 2 November: Cursor blink, Off, and the cursor no longer blinks while you type); and a site-wide text size. The site must also survive the text-spacing test (WCAG 1.4.12) without clipping.
7. **Reflow at 400 percent zoom.** At 320 by 256 pixels the practice page must still show the line being typed: the sticky toolbar collapses, and the on-screen keyboard moves out of the way.
8. **Fix tooltips**: Escape dismisses them, the pointer can move onto them, and the library is served from the site at a fixed version rather than from a third-party address at a floating one. The library has been served from the site since 31 October. On a touch screen (1 November) a tap opens a tooltip that stays until its X, a tap elsewhere, Escape or another tooltip closes it, which meets 1.4.13's dismissible and persistent for touch; Escape now puts away any tooltip, however it was opened. `check-tooltips` pins both. Moving the mouse onto a tooltip is still to do.
9. **Make messages last.** Error toasts stay until dismissed, and every live region exists, empty, when the page loads.

### Phase 4. Structure and names

1. **The megamenu becomes a disclosure**: a button with `aria-expanded` that opens a list of links, not an ARIA menu, with Escape returning focus to the button.
2. **Tabs become real tabs**, with arrow keys, or plain toggle buttons with `aria-pressed`; one pattern, used everywhere (it is one of the components in the design plan).
3. **Site search becomes a proper combobox**, with `aria-activedescendant` on the active result.
4. **Every state gets text.** Achievements say "earned" or "not yet earned"; the flagged-run marker gets a visible word; the streak chip reads "3-day streak". Visually hidden text replaces `aria-label` on plain spans. Arrows come out of accessible names, and every visible label appears in its accessible name.
5. **Every chart gets a table.** A "Show as table" toggle under each chart on the stats page.
6. **Forms tie errors to fields** with `aria-invalid` and `aria-describedby`, and mark required fields in words.
7. **Headings run in order on every page.** The home page goes from h1 to h3 today.

### Phase 5. Games

Some games are built on speed and sight, and no amount of work will make Snake playable by ear. The honest course is to say so and to offer good alternatives.

1. **Label each game** on the games page with what it asks of the player: sight, speed, or neither.
2. **Give every real-time game a speed control**, and pause on Escape.
3. **Make the turn-based games fully accessible**: Hangman, Story and Bigrams, with their prompts and results in live regions.
4. **Respect reduced motion in every game.**

### Phase 6. Prove it, then say it

1. **Run axe on every page by machine.** Playwright opens every page in the sitemap, in Light, Dark, a high-contrast theme and one colorful theme, and fails the build on any serious or critical violation.
2. **Run the keyboard-path gate, a forced-colors run** (Playwright can emulate it), **a 320 by 256 run and a reduced-motion run** on the main templates.
3. **Test by hand before launch**, with the screen readers listed in phase 2, and again after any change to the typing surface.
4. **Publish an accessibility statement** that says what works, what does not, and how to report a problem. Claim conformance only after the hand tests pass.

**Item 4 done on December 1, 2026 (release 279), as far as it can be before the hand tests.** The statement is `/accessibility/` (`src/accessibility.md`), on the owner's word of December 1, 2026: aim at WCAG 2.2 AA and say plainly where the site falls short. It says the site aims at 2.2 AA and does not claim it; what helps; what the gates check, in plain words; that the hand tests are written and not yet done; what falls short (the games that need sight and speed, typed and untyped text alike in some themes, forced colors beyond the cursor and switches, 400 percent zoom, hovering a tooltip, controls under 44 px on a few pages, and no scan of every page); and how to report a problem through the contact form. The same release makes the jump to a heading from an article's contents (`auto-toc.js`) honor reduced motion, the last scripted scroll found that did not. It is linked from the footer's The site group, the site map's Legal and accessibility group, search, and Settings, Accessibility (The accessibility page). New gate, `check-a11y-statement` (`npm run a11y-statement`), pins its key sentences, its links into Settings, the games and fonts it names, and every place that links it. Items 1 to 3 are still to do: no axe run on every page; no forced-colors, 320 by 256 or reduced-motion run of the keyboard-path gate; and no hand tests. When one is done, the statement's sentence about it changes in the same commit as the gate.

## How we will know it is done

- No serious or critical axe violation on any page, in four themes.
- A keyboard user can reach and use every control on every page, and leave every one.
- A screen-reader user can take a timed test, a lesson and the turn-based games, and hear their results.
- Every theme passes the extended theme gate.
- Windows High Contrast shows the caret, progress, switches and focus.
- The statement page is published, and every claim on the features page is true.

## Decisions for you

1. **What a screen reader says by default during a test.** Decided on 16 October, as recommended: each word as you reach it, with mistakes off until the person turns them on. Reading every mistake is tiring at speed.
2. **The text floor.** Recommendation: 13 px for labels and 16 px for anything meant to be read.
3. **Whether a system request for more contrast should switch on the high-contrast theme.** Recommendation: yes, but only when the person has not chosen a theme themselves.
4. **Whether to pay for an audit by disabled testers before launch.** It is the surest test there is, and worth what it costs. Recommendation: yes, once phases 1 to 4 are done, if the budget allows; the hand tests in phase 2 are the minimum either way.
5. **Games that cannot be made accessible.** Recommendation: keep them and label them honestly, rather than hiding them.
