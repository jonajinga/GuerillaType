# Keyboards plan: a keyboard of your own

The on-screen keyboard under the typing text shows the next key and the key you pressed, in one plain style. This plan makes it a keyboard a person builds: its form, case, keycaps, legends, switches, sound, lights and the settings keys on it, and makes it teach as well. The same keyboard sits on the desk in Your quarters, skins the key map in Stats, and shows on the public page.

Written December 5, 2026, from the owner's answers of that day. It follows the Quarters wave's keyboards (plans/wave-quarters.md, WQ6 to WQ8) and builds on them; nothing here reopens a decision made there.

What comes next, from the morph to the real keyboard on a desk, is in [a keyboard without limits](keyboards-free.md) (December 22, 2026).

## The owner's answers (December 5, 2026)

1. **Coins.** A keyboard is personal, like a Supply Depot item, so its parts may be bought with GuerillaCoin, which is earned by typing and never bought with money. "I want this world class." The rule that every feature is free still holds for everything that helps a person type, read or learn (below, "What is never sold").
2. **Sound during runs.** Yes, under Sound. A keyboard's own sound becomes one choice among the key sounds in Settings, and plays during runs when Sound is on and that choice is picked. This replaces the decision of November 28, 2026 (art/items-1, board.mjs) that a keyboard's sound plays only in Your quarters and the showcase.
3. **Lights during runs.** Replaced December 23, 2026 (One for one, below): every light plays, and Calm is a choice. As first answered: Calm by default. During a run the keyboard may show a steady light, the next key, a soft glow where you press, a fading trail, finger zones and the heat of your mistakes. The livelier effects play in the workbench, between runs, and during runs only when the person turns on Effects while typing. Nothing ever flashes more than three times a second, and nothing moves when motion is reduced.
4. **Teaching.** All four, made as good as they can be: mistakes on the keys, the home row and fingers, the fading keyboard, and blank caps with a hidden board.

## One for one (the owner, December 23, 2026)

"I'd really like it if the keyboard a user designs is used one for one (look and act like) it on typing sessions and not a dumbed down version."

The keyboard under the typing text is the build, whole: the case of a plain shape, the mat, the rest and the cable, the number row, the Fn key and the jobs, the knob, every light, what is alive, the wear, and the feel, at every width. One function draws it for the workbench and for every page that is typed on (keyboards/shown.js), and `npm run keyboard-one-for-one` holds the two together, part by part. This replaces three older decisions: extras never under the typing text, Calm to begin with, and the typing keys alone on a phone.

- **What lies over it:** the teaching aids (the next key, the finger colors, Fading, Blank, the hidden board), which are the person's and not the build's. The finger colors and Fading start on, so on a build with keycaps, a case, a board, or legends of its own they rest until the person sets them (keyboards/aids.js; `preferencesAt` tells). Settings says so under each. In a lesson that teaches the keys, the resting finger colors are a mark at the foot of each cap, and the cap keeps its color.
- **What still quiets it:** Calm, Keep the keyboard still, and reduced motion. A person who set Calm themselves keeps it; everyone else moved to Effects (`ON_BY_DEFAULT`, profiles.js).
- **Its room:** the text never moves. On a low screen the whole drawing is made smaller, and nothing is cut off (live-aids.css).
- **The site's Typing keyboard on a phone** (engine/virtual-keyboard.js), tapped in place of the phone's, wears the build's colors, caps, legends, press, lights, wear, and sound (keyboards/tapped.js). Its keys keep the size a thumb needs, so its form stays its own.

## What is never sold

Every control that helps a person type, read or learn is free for everyone, in both builds, from the first visit:

- showing or hiding the keyboard, its size, its layout and the shape of its keys (the seven shapes of today);
- every teaching aid: the next key, mistakes on the keys, home row bumps, finger zones, the fading keyboard, blank caps and the hidden board;
- legend size, position and case, and the contrast rule that keeps every legend readable;
- the volume, Sound on and off, reduced motion, and Calm or Effects while typing;
- the site's own keyboard (ink and paper, which follows the theme), with the three switch feels and the calm lights.

What coins buy is the look and the voice: case materials and colors, keycap sets, cap profiles, artisan keys, cables, wrist rests and desk mats, sound voices, lively lighting effects, and whole keyboards. A part once owned can be set however the person likes, as often as they like, at no cost.

## What there is today

- **The live keyboard** (src/assets/js/viz/live-keyboard.js, geometry in viz/keyboard-geometry.js) draws SVG keys 64 by 56 with a gap of 6, in seven shapes, three modes (next, react, static), three key counts and four label styles, on 68 layouts in ANSI and ISO. It has no mistake state and no home bumps. Settings in partials/settings/keyboard.njk; the anchors there are pinned.
- **The Stats key map** (stats/viz-keyboard.js) colors keys by error rate, average time and mastery, with one Tab stop.
- **Sound** (engine/sounds.js) has 28 synthesized themes and 11 recorded sets, an error sound, one volume and haptics; `playKey` is called once per key from practice-boot.
- **Owned keyboards** wait on the branch art/items-1 (art/keyboards/): a schema, 37 items (7 forms, 24 add-ons and 6 hand items) at 50, 150 and 400 coins, and the press motions by feel. WQ6 brings them to the site and WQ7 lets them skin the live keyboard.
- **Speed.** The `typing-perf` gate holds a keypress to 4 ms at the 99th percentile, but it never turns the keyboard on.
- **No rule on flashing** exists anywhere on the site yet.

## The workbench

The keyboard is built at the **workbench**, one page (`/keyboard/`) reached from Settings (Keyboard, "Build your keyboard"), from the Supply Depot's Keyboards part, and in Your quarters from the bench in the Workshop. Every change shows on the keyboard at once and is kept at once, with Undo; nothing needs saving.

A person keeps up to six **builds** (a name chosen from the site's list, as pets' names are) and picks one to type on. A whole keyboard bought from the Depot arrives as a build of its own.

**Rebuilt, December 22, 2026.** Where this section differs from the list below, this is how it stands. The keyboard and its line are held in view while the rows scroll. The rows are Board, Case, Keycaps (with Profile), Legends, Single keys, Lights, Voice, Extras, and Feel, and their choices are pictures. A thing not owned is a choice too: it is tried on the keyboard, seen and heard on this page alone and never saved, under one line with its price, Buy, and Put back. The sheet behind the build's name makes, renames, starts over, pictures and deletes a build, and asks its question in place.

### The Apple way

The owner approved this plan on December 5, 2026, on the condition that the workbench and every place a keyboard shows follow the site's Apple design standard: plans/apple-sitewide.md and the quiet standard of plans/quiet.md, section 3, built from the shared parts in partials/apple.njk and held by `check-apple` and `calm`. So:

1. **One idea on the screen.** The page opens on the keyboard, large, with the large title "Workbench", its way back, and the information button; the line under the title lives in the information window, never on the page. Under the keyboard is one line to type on, to try the build. Nothing else is in the first screen but the build's name and the two equal buttons.
2. **Two equal buttons:** Type on it (makes this build the one under the typing text) and Share (the picture, and the public page when Show my keyboard is on). Undo is a plain link beside the build's name.
3. **Quiet rows.** The parts are the shared grouped list, in the order of the sections below: Form, Case, Keycaps, Legends, Switches and sound, Lights, Settings keys, Extras. Each row shows its name and its value at the right ("Keycaps: Olive", "Lights: Glow on press") and opens in place, as the Depot's shelves do. Inside, choices are the shared rows, the shared switch, and the segmented switch where there are two to four choices (feel: Linear, Tactile, Clicky; depth: Shallow, Normal, Deep; while typing: Calm, Effects). Colors are a row of round swatches, each a 44 px target with its name for screen readers; no chips, boxes or arrows.
4. **One sheet.** A part the person does not own shows in its row with its price; choosing it opens the shared item sheet (the one sheet of plans/wave-quarters.md, "The four places as one system"), with its picture, its grade, Buy and the way to earn it. The sheet opens nothing further. The builds list (six at most) opens from the build's name in the same sheet.
5. **One setting, one home.** The workbench holds the build: how the keyboard looks and sounds and lights. Settings, Keyboard holds how it behaves for the person: shown or not, size, layout, the teaching aids, Calm or Effects while typing, and reduced motion; Settings, Sound holds volume and the choice of "Your keyboard". Each is changed in one place, and each place links to the other in a plain line.
6. **Depth.** Every control is at most two levels from the page: a row, then its choice.
7. **Phone.** The same in one column, the keyboard scaled to fit with no sideways scroll; every target 44 px, the knob included (on a phone the drawn knob is a picture, and the volume is the slider in Settings, Sound); no text under 12 px; legends never cut off.
8. **Words and controls.** The workbench gets its own ceilings in `calm`, measured at 390 px, both builds, with the parts' rows closed: the title, the keyboard, the line to type on, the build's name, the two buttons and the eight rows.
9. **Icons and motion.** Lucide only. Motion is small and has a purpose (a press, a light, a row opening), and stops with reduced motion.
10. **Every place a keyboard shows.** The Depot's Keyboards part, Your cache, the Trading Post, Stats and the public page use the same rows and sheet; the keyboard is a picture in them, never a new kind of control.

### Form

Today's seven shapes stay free. Owned forms add the case around them: 60 percent, 75 percent (with a knob), tenkeyless, full size, split, ortholinear, and the typewriter. Keys always follow the person's layout (QWERTY, Dvorak, Colemak and the other 65), ANSI or ISO.

A whole keyboard draws in its own form (December 22, 2026): 60 percent, 75 percent, tenkeyless, full size, split, straight columns or typewriter, for every layout the site offers. One table, viz/board-forms.js, sets out the keys for the typing page, Stats, the workbench, the public page and the pictures in the Shop. A phone draws the whole board too, with each name as large as its cap holds and none under 6 px; on a computer none is under 12 px.

### Case

Shape (rounded, slab, or the G corner, rounded large as the mark's G), material (silver, graphite, red, blue, walnut, clear acrylic) or a color. Clear acrylic shows the plate and the switches faintly through it. An edge light under the case (underglow) is part of the lights.

### Keycaps

- **Colorways:** ink and paper (free, following the theme), then olive, navy, retro, white, bumble, matcha, lavender and carbon, and more by season.
- **Zones:** a color for letters, modifiers, accent keys (Escape and Enter) and the space bar, and by row.
- **Profile:** Low (flat), Sculpted (each row tilted and set at its own height) and Round (tall, with spherical tops).
- **Artisan key:** one on Escape, from the site's set (gorilla, banana, coin, leaf, and more).

### Legends

Position (top left, center, front edge), size (three), case (lower, upper), shifted marks shown or not, and blank. A legend color the person picks is drawn only if it holds 3 to 1 against its cap; otherwise it is drawn near black or near white, and a line under the picker says so. Legends use the site's own type. No legend is ever typed in by a person: like handles, every word on a keyboard comes from the site, so nothing typed can show on a public page.

### Switches and sound

- **Feel:** linear, tactile or clicky. Each has its own press: linear goes down in 60 ms and up in 120; tactile in 70 with a small bump; clicky in 45 and up in 150. Depth: shallow, normal or deep.
- **Voices:** each feel has a voice, and three more are sold: Deep (a low, soft knock), Quiet (short and soft) and Typewriter (a bar's strike, and a small bell on Enter).
- **How it sounds.** Every sound is synthesized fresh in the browser, as the site's sounds are now: a short filtered burst for the key reaching bottom, a click for clicky switches, a soft bump for tactile, and a quieter sound as the key comes up (which can be turned off). The pitch varies a little from key to key so it never sounds like one recording. The space bar, Enter, Shift and Backspace are deeper, with a faint rattle. The case colors the tone: walnut warm and low, metal brighter with a short ring, acrylic bright and hollow.
- **Under Sound.** In Settings, Sound, "Your keyboard" joins the key sounds. Volume, the error sound and haptics stay where they are and apply to it. On a phone that vibrates, each feel has its own short pattern when haptics are on.

### Lights

Modes: Off, Steady, Glow on press, Trail, Ripple, Wave, Breathing, Color cycle, Finger zones, Heat and Next key. A color (two for Wave), brightness up to 45 percent of the cap, and speed. Light is drawn as a soft glow under and around each cap, never by flooding it, so legends stay readable.

- **While typing a test:** Effects (the default since December 23, 2026) lets every mode play during runs. Calm allows Steady, Glow on press, Trail, Next key, Finger zones and Heat; any other mode rests on Steady while a run is going and comes back when it ends.
- **Flashing.** No part of the keyboard may change brightness sharply more than three times in any one second, in any mode, at any typing speed, and no saturated red may flash at all. One guard in the drawing loop holds a key steady rather than let it flash a fourth time. This follows the general flash threshold of the accessibility guidelines (WCAG 2.3.1), and a new gate proves it.
- **Reduced motion.** When the person's system asks for it, or the site's own switch is on, no light moves: Ripple, Wave, Breathing and Color cycle show one still frame, and a press shows only a steady glow.

### Settings keys

A **Fn key** on the bottom row. Held, it shows second legends on the number row and the arrows: brightness down and up, effect back and forward, volume down and up, and sound on and off; pressed with Fn, they change the setting at once. A browser cannot read a real keyboard's Fn key, so the layer opens by holding the drawn Fn key, or from a switch in the workbench; no real key is borrowed for it, so no shortcut a person already uses is lost. The Fn key and the knob are on the typing page too (keyboards/controls.js). The 75 percent form's **knob** turns the volume when dragged, or with the arrow keys when it has focus, and says its value to a screen reader. Fn shortcuts never act during a run, so they cannot cost a keystroke.

### Teaching

The teaching aids are switches in Settings, Keyboard (rule 5 above); the workbench's line to type on shows them at work.

- **Mistakes on the keys.** A missed key glows warm for 400 ms and shakes 2 px (still, when motion is reduced), and the key that should have been pressed is outlined. After a run, the results show the keyboard with the keys where you slowed or slipped, for ten seconds or until you start again.
- **Home row and fingers.** Bumps on F and J (or the home keys of the person's layout), and finger zones as tints on the caps in the hand guide's colors.
- **The fading keyboard.** Each letter's legend fades as Stats shows the person has learned it (mastery from the key map), until they type on blank caps. A key they start to miss comes back. This is the fading keyboard of the lessons plan, phase 3.
- **Blank caps and the hidden board.** Blank caps as a legend style, and a switch that hides the keyboard while typing and brings it back on a mistake, until two seconds of clean typing.

### Extras

Cables, wrist rests and mats, as items. They show in the workbench, under the typing text, on the Quarters desk, on the public page and in a saved picture (`look.stage`, viz/keyboard-geometry.js).

## Where the keyboard shows

| Place | What shows | Lights | Sound |
|---|---|---|---|
| Under the typing text | the active build, whole | every mode, or Calm | under Sound |
| The workbench | the build being made | every mode | when Sound is on there |
| Stats key map | form, caps and case only | none: the colors are data | none |
| Results | the keys where you slowed or slipped | Heat only | none |
| Your quarters, the desk | the active build, small | Steady, or the build's mode at dusk | when the room's sound is on |
| The public page | the active build, with Show my keyboard (on from the start) | a still frame | a sample on request |

### The showcase

On the public page, Play shows the person's best run typed out on their own keyboard, with its lights and sound, from the keystroke replay the account service already keeps (workers/api social/replay.ts). With accounts off, the person can play it on their own page from their local record. A picture of the keyboard can be saved as a file, drawn from the same SVG.

## Coins

The prices hold at the three grades of the Quarters wave (answer 29): Standard 50, Rare 150, Unique 400, and earned things that are never sold.

| Grade | Examples |
|---|---|
| Standard (50) | a keycap colorway; a case color; a cable; a desk mat |
| Rare (150) | walnut or clear acrylic cases; Round and Sculpted profiles; an artisan key; the Deep, Quiet and Typewriter voices; Ripple, Wave and Color cycle |
| Unique (400) | a whole keyboard with something alive in it: one whose lights follow the time of day, a typewriter whose carriage moves and returns, a board whose underglow follows the room's radio |
| Earned | the gold caps for finishing the course, a keyboard for a hundred-day streak, a lights mode for a perfect run at a set speed |

Parts sell back at half and trade on the Trading Post like every Depot item. Builds are not traded; their parts are. The coin tables of plans/coins.md are recomputed when the catalog is final, as the Quarters wave's are.

## Partner keyboards

A partner's keyboard is a whole build, one data definition in the account service, added from the desk (WQ8). Its maker's name shows on its sheet and its plate, served when the page loads, and never in the repository or the built site. It is bought with GuerillaCoin only and open to everyone. A partner may give a voice and a lighting mode of its own, drawn from the site's parts, so no partner's code runs on the site.

## Data

The keyboard item schema (art/keyboards/schema.json) gains, all optional so every keyboard already drawn stays valid:

- `profile`: low, sculpted or round;
- `legend`: `position`, `size`, `case`, `shifted`, `blank`, alongside its `font`;
- `case.glow`: the underglow's color;
- `sound`: `voice` and `release` (whether keys sound as they come up);
- `lights`: `mode`, `colors` (one or two), `brightness`, `speed`;
- `knob`: true on forms that have one;
- `extras`: `cable`, `rest`, `mat` by item id.

A person's builds live in `preferences.keyboard`: `{ active, builds: [{ id, name, parts, settings }] }`, where `parts` are item ids the person owns and `settings` are the free choices. It syncs by the existing rule (each part of the preferences, last writer wins), and a part that is sold or traded away falls back to the site's own in that build. The public snapshot carries the active build only, well under 1 KB.

One keyboard (December 22, 2026): the board, a whole keyboard, is a part of the build like any other, an id in `parts`, and `board-plain` there means the plain keyboard was chosen on purpose. Before this it was kept apart, in `quarters.places.keyboard`. That place is still written, with the board of the build in use, for pages and devices not yet updated, and a choice made there later is followed. The rule is `settledKeyboard` in keyboards/parts.js; every change goes through social/my-keyboard.js.

The teaching switches, Calm or Effects, and the flash and motion settings live beside today's keyboard settings, not in a build, because they belong to the person rather than to a keyboard.

## Speed

- A keypress stays at 4 ms or less at the 99th percentile with the keyboard on, the busiest lights and sound playing. The keydown handler only records the key and asks for one frame; lights and sound do their work outside it. `typing-perf` gains that case.
- The light loop runs only while something moves: at 30 frames a second for slow modes, and not at all when the page is hidden, when motion is reduced, or two seconds after the last press in a still mode.
- One AudioContext, created on the first gesture; voices are built once and reused.
- The live keyboard's script stays within 56 KB compressed, the budget set for keyboards on art/items-1. The workbench is its own page and loads its controls only there.

## Accessibility

- The drawn keyboard is a picture to a screen reader: one line says which keyboard it is and which aids are on. Today's practice announcements do not change.
- In the workbench, every control is a labeled form control, reachable by Tab, 44 px tall, with a visible focus ring; the knob is a slider to a screen reader.
- Contrast: legends 3 to 1 against their caps, and the next key and mistake marks 3 to 1 against what is around them, in both themes, in every colorway, with every light at its brightest.
- No flashing over the threshold, ever; no motion with reduced motion; sound only after the person turns it on.

## Gates

- **New `flash`:** presses keys at 20 a second for two seconds in every lighting mode, both themes, and reads each key's brightness frame by frame; no key may swing sharply more than three times in a second, and no red may flash.
- **New `workbench`:** every control works by keyboard alone; each colorway and legend choice holds its contrast; a build survives a reload and a sync; a part sold away falls back cleanly.
- **New `keyboards`** (from art/keyboards/check.mjs, WQ6): every keyboard draws in every layout and both themes, now with the new fields.
- **Existing:** `check-apple` (the large title, the shared rows and sheet, 44 px targets, no sideways scroll), `typing-perf` (with the keyboard on), `onscreen-keyboard`, `layouts`, `hand-guide`, `sounds-backgrounds`, `screen-reader`, `anchors`, `settings-pages`, `stats-a11y`, `depot`, `trading-post` (on), `public-profile` (on), `voice`, `public-clean`, and `calm` with a ceiling for the workbench.

## The releases

Smallest first. K1 and K2 need no new art or coins and can ship at any time; K5 onward follow WQ6, which brings the keyboards to the site. Each is true in both builds; numbers become the site's release numbers when they ship.

#### K1. The keyboard teaches

- **Adds:** mistakes on the keys (the warm glow, the outline, the shake), home row bumps on each layout's home keys, finger zones on the caps, a site switch for reduced motion, and the flash guard, ready for the lights to come.
- **Files:** viz/live-keyboard.js, live-aids.css, practice-boot (the miss reaches the keyboard), settings/keyboard.njk, settings-copy.js.
- **Gates:** `onscreen-keyboard`, `layouts`, `hand-guide`, `typing-perf` (now with the keyboard on), new `flash`, `anchors`, `calm`.

#### K2. Fading, blank and hidden

- **Adds:** the fading keyboard from each key's mastery, blank caps, the hidden board, and the keys where you slowed or slipped on the results.
- **Files:** live-keyboard.js, the results, stats (mastery read once at the start of a run).
- **Gates:** `onscreen-keyboard`, `stats-numbers`, `screen-reader`, `calm`.

#### K3. The workbench, free

- **Adds:** the `/keyboard/` page on the Apple way's shared parts, with every free control: forms of today, ink and paper caps, legends, the three feels and their press motion, the calm lights, and builds (one to start). Calm or Effects joins Settings, Keyboard. The active build draws under the typing text.
- **Files:** a new page and script, preferences.keyboard with its merge rule, live-keyboard.js (draws from a build).
- **Gates:** new `workbench`, `check-apple`, `onscreen-keyboard`, `sync`, `voice`, `anchors`, `calm` (a new ceiling).

#### K4. Your keyboard's sound

- **Adds:** the switch voices synthesized fresh, colored by the case; "Your keyboard" under Sound; the release sound; haptic patterns by feel.
- **Files:** engine/sounds.js (a voice per feel), settings/sound.njk.
- **Gates:** `sounds-backgrounds`, `typing-perf`, `settings-pages`, `anchors`.

#### K5. Parts in the Depot

- **Adds:** keycap sets, case materials and colors, profiles, artisan keys, cables, rests and mats, and the three sold voices, as Depot items in the Keyboards part; the workbench shows each with its price; Your cache and the Trading Post take them.
- **Files:** art/keyboards/ (the new fields), engine/depot.js, the Depot and cache scripts, workers/api trading routes (`kb:` keys).
- **Gates:** `depot`, `keyboards`, `trading-post` (on), `workbench`, `calm` (both).

#### K6. Lights, all of them

- **Adds:** Ripple, Wave, Breathing, Color cycle and Heat, the underglow, the Fn layer and the knob.
- **Gates:** `flash`, `typing-perf`, `workbench`, `screen-reader`.

#### K7. The showcase

- **Adds:** the build on the public page and the desk, Play for the best run, and the picture to save.
- **Files:** quarters-public.js, profile routes (the build in the snapshot, checked by cleanQuarters), the replay reader.
- **Gates:** `public-profile` (on), `quarters`, `calm`.

#### K8. Unique keyboards

- **Adds:** the first three Unique keyboards, each with something alive in it (answer 29 of the Quarters wave), and the earned ones.
- **Gates:** `keyboards`, `flash`, `depot`, `achievements`.

#### K9. Partner builds

- **Adds:** a partner's keyboard as a whole build, with a voice and lights from the site's parts (extends WQ8). Done in release 327: the definition names a voice, lights (mode, colors, brightness, speed), an underglow, a profile and legends from the site's lists; on a person's desk they are the defaults of builds that leave them unset (build, then desk, then plain); a sold light or a voice plays with the keyboard without buying it, Afterglow never; no migration.
- **Gates:** `depot` (on), `keyboards`, `public-clean`, Worker tests.

## What is measured

Before K1 and after each release: the keypress time with the keyboard on, the light loop's frame time on a mid-range phone, the live keyboard's compressed size, and the flash gate's worst count. After K3: how many people keep the keyboard on and how many make a build, from the site's own counts, shown only on the owner's desk.

## The owner's answers on the details (December 5, 2026)

The owner accepted all four recommendations:

1. **The page is the workbench**, at `/keyboard/`, and in Your quarters it lives at the bench in the Workshop.
2. **Six builds** a person may keep.
3. **Synthesized sound only.** Every voice is made in the browser; recorded sets may come later as Rare items only if synthesis falls short.
4. **Off on a first visit.** The keyboard starts off (plans/app.md, decision 39), and the workbench and Settings offer it plainly.

## Open questions for the owner

None open.
