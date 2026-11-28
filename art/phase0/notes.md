# Phase 0: what changed each round, and why

Kept in art/, never served. The board is art/phase0/board.html (built by
art/phase0/board.mjs); the checks are art/check.mjs.

## Round 0: a new head (thrown away)

The first draft drew a new gorilla head from scratch on the 96 grid (three
"characters": a grin, a calm face, a bold face). On the owner's word
("this is not anywhere near what i wanted I wanted close to the original
logo") it was thrown away. E6 means today's design redrawn as clean paths
of our own, not a new character.

## Round 1: today's mark, rebuilt

- art/parts/trace.mjs samples today's layers (lib/og/picture.js) and
  grows a new outline of our own through points on them: corners where the
  direction turns more than 24 degrees, smooth spans between, a point
  added wherever the new curve strays more than the tolerance. Written to
  art/parts/mark-points.mjs.
- First pass strayed 0.54 units on the keyboard: where a straight edge met
  a rounded corner the smooth point took a tangent that was not the
  line's, so the corner bulged, and long straight edges carried useless
  points. Fixed in geom.path: control arms a third of the distance to
  each neighbor (uneven spacing never bulges) and a point type with a
  fixed tangent where a line meets a curve; today's straight edges stay
  single straight spans. Every layer now within 0.25 units (about 1 px at
  512).
- The owner, again: "we aren't doing pixel art at all vector", and the
  mark is flat, two tones. Shading, rim light and texture are off the
  mark; treatment 2 of the dark theme is for the round picture only, as
  flat tones.
- 16 and 24 px: a pixel map was tried and dropped (it imitated pixels).
  Now the outline is the master's and the features are drawn again for
  the size as vector shapes with their straight edges on whole pixels.
- Looking at 16 and 24 at true size: the face read as stacked bars (brow,
  muzzle and a grin running straight across). The grin is now a short
  curve on a rounder muzzle, the nose a notch at its top.
- The knot first had a paper ring round it: it read as a bolt. Now it is
  a round of cloth with one paper crease, and only in refinement 3.
