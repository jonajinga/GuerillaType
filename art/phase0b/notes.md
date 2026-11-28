# Phase 0b: two eyes and the keyboard, what changed each round and why

The board is art/phase0b/board.html (built by art/phase0b/board.mjs); its
checks are art/phase0b/checks.mjs, using art/check.mjs's measures.

## Round 1: building

- The far eye (art/parts/fareye.mjs). The ink between the brow's tip, the
  muzzle's corner and the face's front edge is about 1.7 by 2.6 units:
  version A fits a foreshortened almond there and changes nothing else;
  B turns the face's front edge a unit toward us at the eye (a smooth
  cosine ease, so the outline stays one curve) and draws the brow's tip
  back half a unit; C turns two units and adds a small second brow ridge.
  The far eye is drawn by the near eye's own code (eye.mjs takes a shape),
  so it is built for dark the same way.
- The keyboard (art/parts/keyboard.mjs, mech). The G is narrow: where the
  notch comes in there is room for about four keys. A real layout's wide
  end keys (Backspace, Enter, Shift) ate that room and left rows like
  "Tab Q". Each row now keeps whole keys and lets its leading modifier
  (Esc, Tab, Caps, Shift) take up the slack, as a real row's stagger does,
  so every row ends flush at the G's edge; the bottom row is Ctrl, Win,
  Alt and the spacebar to the edge. The 60 percent uses a coarse pitch
  close to today's chunky keys; the 75 percent adds the function row.
- Legends: a small single-line letterform of our own (art/parts/
  legends.mjs) on a 4 by 6 grid, with symbols for the modifiers.
- Hands (hand.mjs, placed by keyboard.mjs): the left from the left side,
  the right from the right, wrists running off the case into the fur.
  Their paper keyline is kept inside the case so it never cuts the arm
  from the body. Finger creases read as dashes at this size; dropped.

## Round 1: what the checks found

- Edge contrast 1.0: the case's paper keyline ran out past the body at the
  case's top right corner, into the gap under the chin. Clipped there.
  Then the right hand's paper finger gaps reached the gap between the
  legs; the hands are raised and clipped above it. Then a stray paper
  sliver at the same place: merging already relative paths moved a
  subpath (a relative move after a close). Only absolute paths merge now,
  and the keyboard is written short once, at the end.
- File size: 21 to 42 KB against the 16 KB a person's picture may use.
  Keycap layers are gathered by color (every skirt, then every top, then
  every lit edge, then every legend), keycaps are <rect>s, the case and
  the hand are defined once and used where needed, the fur outline is
  kept once for the fur and the far eye's clip, and a mark with a
  keyboard (and every whole mark) is written to a tenth of a unit, a
  quarter pixel at 256 px. Now under 15.7 KB.
- Mush: at 16 to 32 px five rows with a pixel each and a pixel between
  do not fit; the rows ladder now keeps as many rows as fit (three at
  16 px), spread evenly on whole pixels. At 48 px every key and every gap
  is opened to a pixel.
- Legends under 3:1: olive's accent and retro's modifiers took new legend
  colors.
- The far eye under a pixel wide (A at 48 px and below) is left out
  automatically, and kept inside the fur with an ink rim near it.

## Round 2: the board, looked at

- The customizer: the page carries the keyboard's own modules and
  imports them from blob URLs, so the form redraws with the same code as
  the board. Driven in Chromium (preset, layout, a color, artisan, theme):
  no errors. A person's own colors could make a legend unreadable; each
  legend now takes ink or paper where its color falls under 3:1.
- "ESC" drew as "ES<": at a legend that small the quarter-unit point
  rule dropped the C's corners. Legends are now drawn on their glyphs'
  own grid and scaled in place, so every corner stays; the check learned
  that a path takes fill="none" from its group.
- The anatomy's markers sat on the legends; each is now on a key's
  corner.
- Bytes again (the transforms): the hand's fingers and the plate are
  <rect>s; the lit edges are written short.

## Round 3: the details

- The resin artisan read as a puck with a band, not as our gorilla. It is
  now the mark's own head in miniature (the outline, the tails, the
  band's line and the muzzle), thinned to every other smooth point at that
  size.
- The stand angle barely showed between 0 and 12. The keycaps' front
  walls and the case's front lip now deepen twice as fast.
- The hand's shapes are defined once and used for both the paper keyline
  and the ink, which brought the busiest board (75 percent, navy, with the
  artisan key, 256 px) back to 15.8 KB.
- Looked again at every section in light and dark: the far eye versions
  at every size, the keyboard ladder in true pixels, the six colorways at
  48, 96 and 256 px. All checks pass, phase 0's included.

## The owner's corrections, and three more rounds

The owner on the first board: "You put the eye in the wrong place. I was
thinking a full qwerty keyboard." Then: "No keyboard in the gorillas
hands just in the body."

### The far eye, across the bridge

- How a gorilla's face reads in three-quarter view: one brow ridge across
  both eyes, the bridge of the nose coming down between them to the nose
  pad, both eyes on one line under the brow and above the nose. In the
  mark the face's profile from the brow's tip down to the nose is the
  bridge, so the far eye now shows past it, forward of the near eye, on
  its line, with the far end of the brow over it (fareye.mjs): A peeking
  past the bridge, B across a narrower bridge, C a slight three-quarter
  with the near eye moved back a unit.
- First try drew the bridge as a paper ridge: it read as a white pillar
  between the eyes. The bridge is now the face's own ink, its edge hiding
  the far eye's back corner.
- The ink bridge bit into the near brow's tip and the muzzle's corner; it
  now runs from just under the brow to just above the muzzle.
- A check: both eyes' irises within a third of a unit of the same line,
  under the brow and above the nose, the far eye forward of the near one.

### The keyboard, a full QWERTY in the body

- Tried first (and dropped on the owner's word): a full board held across
  the front, and one on a stand. The keyboard now stays in the body
  (art/parts/qwerty.mjs): every key of a real 60 percent (61 keys) and 75
  percent (82 keys) in its true place and stagger.
- The G cannot hold a board three times as wide as it is tall, so the body
  widens 2.5 units at the back and 3 at the chest and the front legs; the
  head, the legs and the stance are today's (shown overlaid on the board).
  The case is a plate in the lower body, its top right the G's curve; the
  G's bar can be a notch in the right bezel, where it cuts no key, but it
  reads as a port, so I recommend the plate without it.
- The plate's foot covered the tops of the slits between the legs, so its
  paper hair met the ground; the foot rose to 73.2. The 75 percent left a
  wide empty bezel; the plate is now as wide as its board needs. The 60
  percent at 48 px fell just under 2 px a key and turned to rows; keys stay
  separate from 1.9 px, a pixel apart (checked: 61 keys at 48 px).
- Bytes: a full board at 256 px is 15 to 22 KB even with every keycap and
  glyph drawn once and placed; the check uses 24 KB at 192 px and up and
  asks the owner to confirm (question 5).
- The customizer now draws this keyboard (layout, colorway, the five
  colors, legends, artisan, stand angle, the G's bar, theme); driven in
  Chromium with no errors.

## The owner again: the eye inside the face, a smooth back, a bigger board

"It looks like a mutant freak with an extra eye growing out of its head.
The other eye I want belongs on the left side of the face as I see it.
Also ... the shoulder looks weird and the keyboard should take up more of
the body space."

- The eye: versions A, B and C (on the bridge) are gone. The second eye now
  sits to the left of today's eye, toward the ear, in the face's ink band
  under the same brow, on the same line, with the nose below and between
  the eyes; the cheek's paper top comes down a little to give it room.
  L1 close (first try 1.6 units apart read as one shape; now 2.1), L2 an
  eye's width apart with today's eye a fifth of a unit right, L3 as L2
  with the left eye smaller. Looked at each at 256 px as a face: each reads
  as a gorilla looking at us with two eyes; L2 best. The check now asks
  for both irises on one line under the brow, the second to the left, the
  nose's top between them, at least 0.6 units apart.
- The back: the widened body's flat block behind the head is replaced by
  one smooth curve from the back edge rising into the head.
- The keyboard: the plate now fills the body, from under the chin and the
  chest to the top of the legs, from near the back edge to near the front
  (the slits between the legs sit 2.4 units lower to make room), its top
  right the G's curve round the chin. The layout finds the largest pitch
  at which the whole board fits under the curve; keycaps may be up to 15
  percent wider than tall, so the 75 percent fills the width too, and a
  board that cannot reach the plate's right edge gets a plate closed in to
  fit it. The G's bar option is gone (it read as a port).
- All checks pass: phase 0's, both eyes on the line, edges, legends, mush
  (61 separate keys at 48 px), points, sizes (under 21 KB at 256 px).

## The owner: the G board for the logo, the full keyboard in the Depot

"Go back to the g board"; "keep today's G board but improve it so it looks
better (same shape though)"; "keep the full keyboard as an element that my
users could add to their profile and buy using guerilla coin and customize
fully with add ons dovetail etc."

- The G board (keyboard.mjs, gboard): today's case, notch and ten keys
  exactly, every key within a quarter unit of today's (checked key by key),
  on an even grid. Ink caps with a paper hairline round the top face for
  the logo; colorway tones, a lit edge, legends and an artisan key on a
  person's picture. Round 1 found a stray vertical line on every colored
  key: a Q command the path compactor did not read (it reads Q now, and the
  key uses an arc). The colored case's paper hair ran into the gap under
  the chin (now clipped to the body); at 32 px and below ten keys could not
  keep a pixel apart, so the board becomes rows there. Navy and black and
  yellow keys vanished into their cases at 48 and 96 px; their key tones
  rose a step.
- The full keyboard (qwerty.mjs) is now a Depot item with add-ons: nine
  keycap sets (three new: matcha, lavender, carbon and orange), case
  materials (anodized silver, graphite, red and blue; walnut with dovetails;
  clear acrylic), a coiled cable with an aviator connector, a wrist rest
  (walnut or leather), artisan keys (the mark's head, a banana, a
  GuerillaCoin, a jungle leaf), legends on or off, 60 and 75 percent.
  Round 2: the dovetails were hidden under the plate's recess; they are now
  drawn in the bezel over it, tails of light end grain between darker
  pins. The cable's coil and connector did not join; fixed.
- The customizer draws either keyboard with every option; driven in
  Chromium through both, with no errors.

## The owner: "I prefer the old G board actually, just move the key left a bit"

- The logo's keyboard is today's G board as drawn today (todayG in
  art/parts/keyboard.mjs), with one change. Measured on today's 512
  drawing: key 4 (top right) cleared the G's curve by 2.5 px; key 8 (third
  row, right) ran 5 px into the G's bar. The ten keys move left 17 px
  together, which makes every margin an even 11 px (to the case's left
  edge, from key 4 to the curve and to the bar, the gap between keys); key 8
  moves 2 px more so its gap to key 7 is 11 too and it clears the bar.
- Small sizes: at 24 and 32 px the pixel keys move one pixel left. At 16 px
  a pixel would push the left keys over the case edge, so they stay and the
  one top key that crossed the curve is left out.
- The check measures every key's clearance on today's drawing at 16, 24,
  32, 48, 96 and 256 px: today's keys cross at five of the six sizes; the
  corrected keys are inside at all of them (closest: 0.05 px at 32 px,
  2 px at 256 px). The colorways apply to the corrected G. The new keycap
  G board (gboard) stays in the code, unused.

## The G's bar, smoothed

The owner, on the corrected G in retro beige at 256 px: the bar is "too
square and doesn't look right, let's smooth that out". Today the case is a
shape and the bar a black box laid on it: a squared joint and a sliver of
case where the G's curve meets the bar's top, a square corner where the
case's right edge meets the bar's underside. The case is now one shape with
the bar cut into it (keyboard.mjs, G_CASE_D, drawn on today's 512 grid):
the curve rounds into the bar's top (7 px), the bar's inner end has round
corners like a key's (5 px), the underside runs into the right edge round a
10 px corner. Same place and size; flat ink and paper. The check now
measures each key against this outline: inside at 16 to 256 px; the bar is
1.25 px tall at 16 px and more above.
