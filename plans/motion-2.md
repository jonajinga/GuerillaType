# Motion, part two: every motion judged, and one feel

Written December 22, 2026, on `task/motion-2`. It follows `plans/motion.md`, whose three releases are live: the Motion switch (release 427), the tokens and closings (release 441), and the page change (release 442).

The owner's request (December 22, 2026): "Make sure our animations are top class too."

This plan covers the whole site except the on-screen keyboard and the keyboard workbench, which another session holds on `task/keyboard-motion`. Both follow the one set in section 2.

## How it was judged

Every motion was filmed from a local build at 390 and 1440 px, in the light and dark themes, at full speed and with the processor four times slower, with motion on, with the device asking for less motion, and with the Motion switch off. For each one: what it is for, how long it takes, its curve, what it animates, whether it drops frames on a slow phone, whether it can be interrupted, and what a person who asks for less motion sees. The frames were read, not only the code.

The standard is the one in `plans/motion.md` and `plans/quiet.md`. Motion must say something: where a thing came from, what changed, what happened. It never delays a key or a tap, never moves text being typed, and never runs on for show.

## 1. The short answer

The foundations are right. The tokens are sound and most of the interface uses them. The cursor's glide is the best motion on the site. The text being typed never moves, in any mode. Nothing in the interface loops but the cursor. Focus goes where it should at once. With less motion asked for, nearly everything is truly still.

It is not yet one feel, for five reasons:

1. **A few things were broken.** Fifteen plain faults are mended on this branch (section 3).
2. **A typed letter takes 76 ms to look typed.** A 60 ms color transition on every letter holds back the one answer a typing site owes its typist. Without it the letter is drawn in 9 ms.
3. **Openings and closings do not meet.** Openings are keyframes and closings are transitions, so a sheet closed in its first 350 ms vanishes in one frame, and the dim behind every sheet lands in one frame.
4. **Some things have no motion and some have their own.** Dialogs on a computer open in one frame; Share has no opening or closing; four menus in one row behave three ways.
5. **The results card does too much at once,** and its big number shows the true speed, drops to zero, and counts up again.

## 2. The one set

The owner's set of December 11, 2026 stands. One token is added and two are retired.

| Token | Value | For |
|---|---|---|
| `--t-fast` | 150 ms, `--ease` | a state changing in place: a press, a hover, a switch, a tab's mark |
| `--t-enter` | 350 ms, `--ease-spring` | something arriving: a sheet, a menu, a panel, a card, a toast. On `--ease` where an overshoot would show an edge or shift a line of text |
| `--t-exit` | 130 ms, `--ease-exit` | the same thing leaving: a plain fade, always shorter than it came |
| `--t-page` | 180 ms, `--ease` | the page change, and nothing else |
| `--t-count` (new) | 600 ms, `--ease` | a quantity growing to its value: a count, a bar, a ring. Six motions today run at 500 and 900 ms |
| `--ease-elastic`, `--move-near` | retired | nothing uses them |

The rules that go with the set:

- Opacity and transform only. Nothing eases a property that moves the layout.
- Nothing in the interface loops.
- Nothing waits on a motion. A press acts at once and the motion follows.
- A thing opened and closed at once reverses from where it is.
- A dim comes and goes with its sheet, at one strength.
- With less motion asked for, by the device or by the switch, everything is still, scripted motion included.

What keeps its own timing, and why:

- **The camp in the footer** (the owner, December 23, 2026; `plans/footer.md`): it moves for as long as it is in view, and is still with motion off, out of view, and on a device that drops frames.
- **A picture that moves:** a game's loop, a scene, the fireworks, the supply drop, the word effects. Each is a drawn scene with its own timeline.
- **A rhythm:** the cursor's blink.
- **A speed a person chose:** the cursor's glide.
- **A challenge:** the test modifiers that sway or spin the text.

A value outside the set is named as a local token at the top of its own stylesheet, never a number in a rule. In the games, `--gx-hit` (450 ms) and `--gx-gone` (250 ms) would take in eight hand-written values.

After the tokens landed, 54 of the interface's 141 timed declarations are still written by hand, 36 of them in the typing test and its bar. Section 5 maps each to a token.

## 3. Mended on this branch

These needed no decision: motion that broke something, dropped frames, ignored the less-motion settings, or ran twice at once. Each was reproduced first. The figures are from the local build before and after.

| # | Fault | Before | After |
|---|---|---|---|
| 1 | A sheet closed by a swipe kept its place. On the leaderboards and Most improved it dropped off the screen 350 ms after it was next opened, with the page dimmed and locked. With less motion it reopened 200 px too low | sheet at 844 px of 844 | sheet in its place |
| 2 | With less motion, transitions were cut to .01 ms, so every element still started one. A change of theme on the library page, slow phone | 3,080 transitions, 1,351 ms stalled | none, 351 ms |
| 3 | Two scripts asked the device and not the Motion switch; one part of the test bar had no rule for the switch | glides with the switch off | still |
| 4 | The test sheet's height transition outranked the shared closing fade | gone in one frame | fades over eight |
| 5 | Withdrawn. A replayed cursor is eased by a transition of 100 ms; the replay places it on whole letters, so the transition is its glide, and the race gate holds it | kept | kept |
| 6 | The toast's rise never played | appears in one frame | rises |
| 7 | A 2 px blur behind search, the settings panel, Share and the picture viewer. Typing in search at 1440 px | 18 of 40 frames slow | 2 of 74 |
| 8, 9, 10 | The pace cursor, a past run's ghost and tape mode glided with less motion asked for. Tape mode and the page follow also eased faster on a faster screen | glide | step by word; ease by time |
| 11 | Six sheets, the settings panel and search were emptied or removed before their closing fade | snap, or fade as a blank box | fade |
| 12 | The live countdown pulsed every 900 ms for ever, out of step with a digit that changes every second | out of step | once on each digit |
| 13 | Fireworks from a personal best played on over the next test while it was typed | over the words, 6 runs of 6 | stopped when the next run begins |
| 14 | At the start of every live race the other cursor bolted across half the text and snapped back. Its first place, a few milliseconds in, was taken as a speed | 67 to 621 px in 0.4 s, then back to 81 | an ordinary pace until a second place arrives |
| 15 | A game's figures were written by swapping their text, and each swap restyled the page. Typing Race, slow phone | 415 elements a frame | the text changed in place |
| 16 | Boss Battle's boss kept breathing while the game was paused | moves | still |

Fault 7 removes a faint blur under four overlays. Sheets, notes and the picture menu had already turned it off, so this makes them alike, but it is a change the eye can see and the owner may ask for it back.

## 4. Every motion, judged

Keep means leave it alone. Mend means it is right in kind and wrong in some part. Remove means it says nothing. Add means a motion is missing where its twin exists.

### The typing test

| Motion | Today | Verdict |
|---|---|---|
| The cursor's glide | one reused animation that keeps its speed when a key comes; never queues, always comes to rest exactly | **Keep.** The best motion on the site |
| The glide's default speed | Slow, 180 ms: trails 1.2 letters at 300 wpm and is drawn through a letter in 99% of frames at 120 wpm | **Mend, the owner's choice:** Fast, 80 ms, as the default (question 2) |
| The glide at a line's end | flies back across the text, up to 923 px, through words already typed | **Mend:** when the line changes, place the cursor; do not slide it |
| The blink | stops while typing and waits a second before it returns | **Keep** |
| A typed letter's color | `transition: color 60ms`; the letter looks typed at 76 ms, against 9 without | **Remove** (question 1). The chosen look "Fade" keeps its own |
| The line scroll | one step, in the key's own frame | **Keep** |
| Smooth lines (off by default) | moves the text for 240 ms, about two letters at 100 wpm | **Mend:** `--t-fast` |
| The start: header, bar and hints fade | 200 ms, together; the first word does not move (0.00 px) | **Keep**, on `--t-fast` |
| The run's buttons on a computer | appear at full strength in the first frame, then fade away | **Mend:** start unseen; fade in only when the mouse returns |
| The progress line | by transform, 120 ms linear | **Keep** |
| Word effects (chosen) | pooled, capped, drawn on copies over the text | **Keep.** Firecracker is the dearest on a slow phone; look at it once |
| Text blurred without focus | 180 ms `filter` | **Mend:** `--t-fast` |
| Restart | the new text in one frame, no empty state | **Keep** |

### The results card

| Motion | Today | Verdict |
|---|---|---|
| The card arriving | 350 ms spring with a small rise | **Keep** |
| On a phone, the card steps 16 px about 0.7 s after it settles | the buttons move under a thumb on its way | **Mend:** place it once |
| The big number | shows the true speed for 90 ms, drops to 0.00, counts for 900 ms; its width goes 355, 223, 289, 355 px, so its neighbors step sideways | **Mend:** write the start before the card shows; `--t-count`; hold the final width |
| The same, on a personal best | the count is cut off after one frame when the service answers, a flicker on the card that matters most | **Mend:** fill the late slot in place; do not redraw the card |
| Earned, the coin, the supply drop, fireworks | all in the first second, the aircraft and crate crossing accuracy and raw speed as they are read | **Mend:** in turn. Card, then numbers, then the drop; fireworks when the numbers are done |
| Fireworks | 3.2 s asked, about 4.7 s played | **Mend:** end by 2.5 s |
| Enter on the card | ignored for 0.9 s; each press extends the wait | **The owner's choice** (question 3) |
| The end of a run | two long tasks follow the last key, 0.5 to 1.3 s on a slow phone before the card | **Mend:** show the card with its numbers first; save, reward and chart after |
| More about this run | opens in place | **Keep** |
| Share | no opening, no closing, and jumps 36 to 100 px when "Link copied" arrives | **Add** both; hold the status line's room |

The fireworks were made again on December 23, 2026 (`fx/best-show.js`). They run behind the card's words and cover nothing, so the owner approved longer times on a page they could press: 2.2 s for a first result, 2.7 for a best by a little, 3.7 for a best by a lot, 4.6 for the fastest of all, 4.8 for a round number, and 5.6 for first on a board. The owner's words: "the fireworks for a best is fantastic. build it like that." The gorilla was shown and is left out.

### Sheets, dialogs, menus and panels

| Motion | Today | Verdict |
|---|---|---|
| Sheets and notes on a phone | rise 350 ms on the spring, fade out 130 ms | **Keep** |
| Closing a sheet in its first 350 ms | vanishes in one frame | **Mend:** one shared rule, transitions with a starting style, so it reverses from where it is |
| The dim behind every sheet | lands in one frame; leaves in 130 ms. Five strengths: .35, .4, .6, .8 and solid | **Add** its entry; **mend** to one strength, .35 |
| A sheet while it arrives | starts at 60% opacity, so its words and the page's are drawn over each other for about 100 ms | **Mend:** solid from the first frame; it travels, the dim follows |
| Every `.dialog` on a computer | opens in one frame, fades out | **Add** the opening |
| The header's panels | open and close well; no dropped frame | **Keep** |
| Moving between the header's panels | two cross-fade, and the page shows through both | **Mend:** the ground holds; only the contents fade |
| The header panel's closing | a roll-up by `clip-path`, the one closing that travels | **Mend:** the plain fade |
| The picture menu | 350 in, 130 out; follows a finger to the pixel | **Keep** |
| The picture menu's dim on a phone | outlives the menu, then snaps bright | **Mend:** fade it with the menu |
| The picture menu's windows (Appearance, Sound) | 220 ms of their own; no closing; on a phone the sheet drops 180 px at once | **Mend:** the set; hold the menu's height |
| Mode, Options, Pinned, New here? on a computer | four menus in one row, three behaviors | **Mend:** all four as the picture menu |
| Search opening on a phone | a blank screen for a frame before the panel | **Mend:** the panel and its ground together |
| Typing in search | moves nothing | **Keep** |
| The settings panel | a blank page, then "Loading", then the list | **Mend:** hide the page when the opening ends |
| The bottom bar | slides back in after every dialog, two motions at once | **Remove** that return |
| Letting go of a dragged sheet | three endings: 150, 160 and none; some grips cannot be pulled | **Mend:** one helper for all |
| Toasts | 350 in, 130 out | **Keep** (its rise now plays) |
| The tour card | no opening | **Add** |
| The picture viewer | opens as a small box that grows; closes in one frame | **Mend:** the shared rule; the picture's shape before it loads |
| Switches, tabs, chevrons, presses | 150 ms | **Keep** |
| Searching the lessons | turns 28 chevrons at once | **Remove** while a list redraws |
| Filtering and sorting a list | nothing moves | **Keep** |
| A change of theme, motion on | links keep the old color for about 70 ms and vanish on the new ground | **Mend:** no transition for the frame the theme changes |
| Focus rings, the skip link | at once | **Keep** |

### Moving between pages

The cross-fade works. No white flash in the dark theme, no scroll jump, and the header holds still. A key pressed as soon as the test is ready is never lost.

It adds about 300 ms to the new page's first frame in the test browser. Pages of one line each show the same wait, so most of it is the browser and not the site. It shipped without a reading on a real phone, by the owner's decision. **That reading is still the most valuable open measurement here.** The rule in `plans/motion.md` holds: if a phone adds more than 50 ms, do not keep it.

### Races, the Shop, achievements, games and the mascot

| Motion | Today | Verdict |
|---|---|---|
| The live countdown | pulsed every 900 ms against digits that change each second | **Mended** (fault 12) |
| The other racer's cursor, first second | bolted across half the text, then snapped back | **Mended** (fault 14) |
| The other racer's cursor, after | a guess corrected in one frame twice a second: hops of 9 to 40 px, forward and back | **Mend:** close the difference over `--t-fast` |
| The finish | Race again takes four places, about 74 px in all, after it can be pressed, as the lines above it arrive | **Mend:** keep each line's room from the first paint |
| A replay before Play | every racer wears place 1 | **Mended** by the races plan (RR0): no place until someone leads |
| A live race on a slow phone | 33 to 37 frames in nine seconds run long; the letters' styles cost most | **Mend** with question 1 |
| The Shop | no loops, one spring, a purchase settled in under 0.1 s | **Keep** |
| Buying | pushes the shelves down 62 px behind the sheet | **Mend:** say it in the sheet |
| A worn effect's preview | one still, for a motion that is being sold | **Add:** play it once when its sheet opens, never in the grid |
| Bars that fill by width | challenges, Stats, Settings, the Earned level bar | **Mend:** `scaleX`, `--t-count` |
| A game's count of 3, 2, 1 | once each, 700 ms a digit | **Keep** |
| A game's clock | eight of eleven modes keep real time within half a percent on a slow phone | **Keep** |
| Pause in a game | every word in its place to the last digit; a count before it goes on | **Keep.** Boss Battle's boss kept breathing: **mended** (fault 16) |
| Less motion in a game | words still fall, since they are the game; every burst, shake and sway is gone | **Keep** |
| Typing Race's figures | restyled 415 elements a frame; "105.35 wpm" changing 60 times a second | **Mended** in cost (fault 15). **Mend** in look: whole numbers, four times a second |
| Fireworks and Keep the Fire on a slow phone | 418 of 619 and 204 of 1,097 frames run long, and then the game's clock runs slow: 0.87 and 0.96 of real time, on rounds posted to boards | **Mend:** step a long frame in pieces, as the room games do; try a real phone before drawing less |
| Keep the Fire: a creature thrown back | jumps in one frame, and the word being typed moves with it | **Mend:** ease the drawn place over 200 ms |
| Keep the Fire: plates and the keeper | ease by the frame, not by time | **Mend:** by time, as Star Shooter does |
| A game's end card | shows the final numbers, drops them and counts up; a setting counts too | **Mend:** count the score alone, from its start |
| A game's end card arriving | snaps in | **Add:** `--t-enter` on the spring, as the results card |
| Ciphers | reads the layout once for each cell it reveals: 28 long frames | **Mend:** read once |
| Catch's caught word, its points, its ground | blur, `margin-top`, `height` | **Mend:** opacity and transform |
| The tower that falls in Guard; the ship's red ring | each says what was lost, where, in under half a second | **Keep** |
| The mascot | acts only in Keep the Fire, beside the fire; still with less motion. No page at rest loops anything | **Keep** |

The stages keep to the rule of December 22, 2026: a ground of their own and five colors in Fireworks and Keep the Fire, the theme elsewhere.

## 5. The hand-written values, and what each becomes

In the interface's stylesheets:

| Value | Uses | Where | Becomes |
|---|---|---|---|
| 60 | 3 | a letter's color; the preview cursor | removed (question 1); the real glide |
| 110, 180 | 4 | the preview cursor | the real glide |
| 120 | 3 | background names; the progress line | `--t-fast`; keeps its own |
| 150, 180, 200 | 9 | a desk row, the blur, the header, label, buttons, held text | `--t-fast` |
| 200 | 2 | the install chip | `--t-enter` and `--t-exit` |
| 240, 250 | 4 | Smooth lines; the mode sheet's pages | `--t-fast`; `--t-enter` on `--ease` |
| 280, 300, 320, 420 | 8 | the erased flash, finished words, the letter fade, the glow | `--t-enter` on `--ease-exit` |
| 400 | 2 | a backdrop; Memory | `--t-enter` |
| 500, 600 | 2 | a bar; a ring | `--t-count` |
| 900 | 1 | the live countdown | once on each digit, `--t-enter` (done, fault 12) |
| 450 to 30,000 | 9 | the test modifiers | the challenge: keep |
| 600 to 1,600 | 4 | the blink | a rhythm: keep |
| 2,600, 4,000 | 2 | a settings flash; a swipe hint | reading time: keep |

In scripts: the glide's 80, 120 and 180 are a person's setting and keep their own. The trail's 320 becomes 350. Tooltips at 80 to 160 become 130 and 150. The menu windows' 200 and 220 become 350. Counts at 900 become 600. The coin line's 420 and 360 become 350.

Curves: `ease-out` (13) becomes `--ease-exit` for a fade out and `--ease` otherwise; `ease` (7) and no curve given (24) become `--ease`; four curves written by hand become `--ease` or go.

## 6. The gate

`scripts/check-motion.mjs` passes 91 of 92 checks on this branch. Three gaps let most of the above by:

- **Part A reads eight stylesheets of 121,** and no keyframe body. It should read all of them, with the pictures' files exempt by name.
- **Parts B and D cannot see scripted motion:** Web Animations and frame loops. Faults 8, 9 and 10 passed them. They should also ask `document.getAnimations()` and sample a cursor's place.
- **Part F is not built.**

To add: a swiped sheet reopened stands on the screen; a change of theme with less motion starts no transition; a typed letter has its color in the frame after its key; nothing from the last run plays during the next.

One check fails on this branch and on the branch it came from: after a reload with Motion off, the switch in Settings reads on. It is to be looked at alone.

## 7. Releases, faults first

Each is small, has its What's new and CHANGELOG entries, and runs its gates in both builds. Numbers are given at ship.

| | Release | What ships | Size |
|---|---|---|---|
| M1 | The plain faults | Section 3, as built on this branch | done; to be joined |
| M2 | The key answers at once | The letter's color transition goes (question 1); the cursor is placed, not slid, when the line changes; the run's buttons no longer flash at the start | S |
| M3 | One opening, one closing, one dim | The shared rule for every sheet, dialog and panel: transitions with a starting style, so each reverses from where it is; the dim comes and goes with its sheet at .35; dialogs on a computer gain their opening; Share, the tour card and the picture viewer join | M |
| M4 | The card, in turn | The big number counts from its start to its value in `--t-count` at a held width; the late answer fills its slot; the card is placed once on a phone; the drop and the fireworks wait their turn | M |
| M5 | Menus and panels alike | The four test-bar menus; the header panels' ground and their fade; the picture menu's dim and windows; the bottom bar's needless return; search on a phone; the settings panel's blank frame | M |
| M6 | The rest onto the set | `--t-count`; the mapping of section 5; the two tokens retired; part A over every stylesheet | M |
| M7 | Letting go | One helper for every dragged sheet: settle on the spring, carry on down, the dim by the distance pulled | M |
| M8 | The races and the games | The other cursor closes its difference smoothly; the finish holds its lines' room; a long frame stepped in pieces; the end card counts the score alone and arrives on the spring; Ciphers reads once; Catch on opacity and transform | M |
| M9 | The card comes sooner | The profiles read once a pass, not 123 times; the days of a mission kept; the replay store opened during the run; no chart drawn for a closed section. Painting the speed before the save is left out (CHANGELOG.md says why) | M |
| M10 | The page change on a phone | The reading, and then keep it or not | the owner's own step |

## 7a. Notes for a builder who has not seen the films

What building M1 taught, and where each later release will catch.

**For every release**

- Less motion is two things: the system's setting and the Motion switch (`data-motion="off"`). `reset.css` now sets every transition to 0 s and every animation to .01 ms under either, so a stylesheet needs no guard of its own. Scripted motion does: anything that moves by `requestAnimationFrame`, a timer or `scrollTo` asks `reducedMotion()` in `util/motion.js`, never a media query of its own. Three of the faults were scripts that asked the system and not the switch.
- A dialog fades for 130 ms after its `close` event. Whatever empties it, removes it or moves its contents at that event cuts the fade at its start. Use `afterClose(dialog, then)` in `util/close-after-fade.js`, and guard `then` against a dialog opened again meanwhile.
- Before a transition is removed, find out whether a script writes the place on every frame or only on every key. I removed the replay cursor's 100 ms transition as a second motion (fault 5) and was wrong: `live/watch-view.js` writes whole letters, so the transition is the glide. `check-live` holds it.
- Measure on a phone's width (390) and a computer's (1440), in both themes, with the processor slowed four times, and count frames over 33 ms. A film at full speed hides most of what is wrong; step through the frames.
- Canvas is painted in software in a container, so a game's dropped frames here may not be dropped on a phone. Say so and do not chase them alone.
- `typing-perf` reads slightly over its limit in a container on every version. Run it alone, with nothing else running, and compare with the same run on the train before the change.

**Gates that pin what these releases change**

- `check-practice-shift`, part C: opening and closing the test sheet on a phone must shift nothing. The bar goes back to the page the moment the sheet closes, so a picture of the bar stands in the sheet until the fade is over (`leaveSheetPicture` in `practice-boot.js`). M3 and M5 must keep that, or move the bar after the fade and change every caller that waits on `closeModeSheet()`.
- `check-open-duels` and any gate that asks whether a sheet is gone must wait for it to leave the page, since it now fades first.
- `check-leaderboards-hub` reads `lb/find-field.js` for `reducedMotion`. `check-live` slices `practice.css` up to the rule `.live-watch--driven .live-watch__cursor{transition:transform`; keep that rule or move the mark in the same commit.
- `check-motion`, part A, reads eight stylesheets. M6 widens it to all; expect it to find hand-written values that section 5 does not list, and add them to the mapping, not to an allow list.
- `check-swipe`, `check-search`, `check-panels`, `check-contents` and `check-overlay-panels` cover the sheets; `check-first-key`, `check-engine-restart` and `check-long-text` cover the test; `check-games` and `check-games-frames` the games. All passed on M1.

**M2**

- The letter's color: `.tt-char{transition:color 60ms linear}` in `typing-surface.css`. The looks that fade on purpose (`fx-fade`, the word effect) have their own rules below it and stay.
- The cursor's default: the saved setting is `caretSmoothSpeed`, and three places fall back to `"slow"` when it is absent (`practice-boot.js`, `settings-boot.js`, `settings-page.js`). A person who never chose has no saved value, so changing the fallback moves only them. Check two things first: that opening Settings does not save the shown default, and that the account's copy of settings (`engine/social.js`, `settings-boot.js`) carries the value only when it is set. If either writes `"slow"` for people who never chose, they cannot be told apart, and the owner should hear that before the default moves.
- A line change: the cursor should be placed, not slid, when its line changes. The glide is `_glide` in `engine/renderer.js`; the fault shows as a diagonal sweep across the text at the end of each line.

**M4 and the results card's wait**

- The guard is `GUARD_MIN_MS = 900` in `practice-boot.js`, with `GUARD_QUIET_MS = 450` and `GUARD_MAX_MS = 2500`. The quiet time is what protects a fast typist who runs past the end, so lower the minimum to 500 and leave the quiet time alone. Test by typing the text at 150 wpm and carrying on for three keys, Enter and Space among them: none may leave the card. Then press Enter once at 0.3 s and nothing else: it should act when the guard ends.
- On a phone the card steps 16 px about 0.7 s after it settles, which moves the buttons under a thumb. Place it once. `check-practice-shift` part F and `check-cls` read this.
- A count that runs up needs a held width (tabular figures and a minimum width), or the line beside it shifts on every frame.

**M3, M5 and M7**

- A sheet dragged down and let go is `util/sheet-swipe.js`. It leaves its inline transform in place until the fade is over; a caller must not clear it on `close`.
- The blur behind dialogs is gone for good (question 4), so the dim alone carries the layering. Keep it at one value for every sheet.
- The bottom bar is being redrawn in another session; leave its own press alone and ask before touching it.

**M8**

- A rival's cursor in a live race is `theirChars` in `pages/live-run.js`. Its speed between two reports is now held between 0 and 300 wpm, which stopped the overshoot; the small step back that remains (about 20 px) is what M8 smooths.
- The game strip writes its numbers through `hud()` in `games/shell.js`, which now changes a text node only when the value changes. Keep every per-frame write to opacity and transform.

## 8. Questions for the owner

1. **A typed letter's color.** Remove the 60 ms transition, so a letter looks typed in 9 ms and not 76? Recommended: yes. It is the one motion on the site that delays the answer to a key.
2. **The cursor's default glide.** Fast (80 ms) in place of Slow (180 ms)? Recommended: yes. Slow trails more than a letter at 300 wpm.
3. **Enter on the results card.** It is ignored for 0.9 s, by the decision of November 2, 2026. Shorten it to 0.5 s, and let an Enter pressed too soon act when the wait ends? Recommended: yes.
4. **The blur behind search and the settings panel** is gone with fault 7. Keep it gone? Recommended: yes. It cost a third of the frames, and every other sheet had already dropped it.
5. **The page change.** Will the owner take the reading on a phone, with the meter of `notes/boards/motion/meter/`?

## Files

- `plans/motion.md`: part one, and the owner's decisions of December 11, 2026.
- `src/assets/css/partials/tokens.css`: the set.
- `src/assets/css/partials/reset.css`: the less-motion rule.
- `src/assets/js/util/motion.js`: the one question, `motionAllowed()`.
- `src/assets/js/util/sheet-swipe.js`, `src/assets/js/util/close-after-fade.js`: the swipe and the closing.
- `scripts/check-motion.mjs`: the gate.
