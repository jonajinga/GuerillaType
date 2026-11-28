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

## Round 2: two values, and small sizes that are the same drawing

- The owner: "no grey, just black and white logos/faces/models etc." The
  drawn-for-dark treatment (gray fur, edge light, amber eye) is gone.
  Every face is the theme's ink and paper; dark is the swap. Built for
  dark now means the eye's shapes: swapped, today's sliver becomes a dark
  slit, so the redrawn eye keeps a ring of light ink in the dark almond,
  with a dark pupil and a light catchlight.
- The owner: "why do some of these look like a dang cyclops?" The 16 and
  24 px forms had been drawn as new shapes (a face block with a bar in
  it read as one huge eye; the keyboard as bars). Thrown away. Below
  1 px a unit the mark is now the master drawing reduced: nostrils and
  lip go first, then the crease; the paper of the brow and muzzle is
  pulled in from its edge so the ink between pieces stays near a pixel;
  the eye, the grin and the band's line grow by what they need to reach
  a pixel, capped in units so the smallest whole mark does not bloat;
  the holes between the legs close; today's ten keys move to whole
  pixels (three rows at 16 px). Checked at true pixels beside today's
  live icons (gt-icon-16, 32 and 48): the same mark, cleaner.
- The checks found paper meeting the ground at 16 and 24 px (the muzzle
  ran past the front of the head): every reduced feature is now kept
  inside the fur. They also found one point 0.22 units from its
  neighbor (today's upper tail closes with a 1 px step; the tracer now
  drops a point that close round the close) and zero-length sides in
  capsule rectangles (rect() leaves them out).
- File size: the whole mark was 9 to 11 KB, over the 8 KB budget. Every
  traced outline now turns clockwise, so plain paths of one color merge
  into one; and path data is written as short relative commands. Now
  4 to 7.5 KB at every size.

## Round 3: the board

- Looked at the whole board at device scale 2. The eye close-ups were
  cropped onto the band; recentered on the eye with the brow and muzzle
  around it. The light and dark lockups floated in a corner of wide
  panels; now centered, two columns. The stretched example did not look
  stretched; now plainly so. The outline example outlined only the body;
  now every shape. The scarf was lost at the neck; broader, with a
  fringe that reads on both themes.
- The parts: the hand's knuckle arcs read as scales and its wrist was a
  stiff block; arcs gone, wrist flared. The keycap's G legend and inset
  top face read at 24 px.
