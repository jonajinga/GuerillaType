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
