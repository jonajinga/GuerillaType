# The art standard

Every drawing on GuerillaType follows this page: the mark, the ten characters, every item, badge, boss, rank insignia and quarters piece. The owner, November 28, 2026: "Make no mistake, i want all of our vector graphics to be of the highest quality, world class and best in class work." Nothing is final until the owner approves its design page. Kept in art/, never served.

The direction is the owner's choice of November 24, 2026: vector, not pixel art; version 3 of the vector samples (art/vector-best/: the original head, chin, brow and nose in profile, the eye, shading, the realistic keyboard, redrawn hands).

## 1. What world class means here

A drawing passes when all of these hold:

1. **It reads at a glance at its smallest size.** A rank at 16 px, a hat at 24 px on a picture, the mark at 16 px in a browser tab. If it does not read there, it gets a size-specific version (section 4), never a blur of the large one.
2. **It belongs to the family.** Same light, same weights, same shapes of shadow, same corners. Put any two drawings side by side and they look made by one hand.
3. **It is right in both themes.** Not inverted: drawn for each (section 6). Contrast of every part against both grounds is measured.
4. **It fits.** An item fits every head it can be worn on, in every expression; a slot never fights another slot.
5. **It is clean.** No stray points, no hairline gaps, no overlaps that alias, whole-pixel alignment of straight edges at the sizes they are shown, the fewest points that hold the curve.
6. **It is original.** Drawn fresh for the site; no trace of another drawing, logo or stock art. The master mark is redrawn as new paths of its own existing design for this reason (E6), keeping the design exactly.
7. **It has character.** A face that looks like someone; an object that looks like it was made, worn and used. This is the owner's eye, not a measure: key pieces come with two or three variants.

## 2. Construction

- **The grid.** Every drawing is built on a 96-unit square (characters and the mark), a 48-unit square (items, badges) or a 24-unit square (insignia, icons-like pictures). Keylines: a circle of 88, a square of 80, guides at 8-unit steps. Optical overshoot of 1 to 2 units for round shapes.
- **Shapes before lines.** Forms are filled shapes; an outline is only where two forms meet or a form meets the ground. No stroke-only drawing except fine detail.
- **One library of parts.** Heads, brows, eyes, ears, muzzles, hands, fingers, keycaps, cloth folds, stitching, metal shine, wood grain, straps and buckles are drawn once, in art/parts/, and every piece uses them. A part is fixed once and every piece that uses it is fixed.
- **Code, not hand-placed points.** Each drawing is a module that writes its SVG from the parts and its own shapes (as art/depot/draw.mjs does), so it can be redrawn at every size and theme and checked.

## 3. Light and shading

The mark (the logo), the mascot, and every face and character the site draws for itself are black and white only: ink and paper, two values, no grays, no mid tones, no tinted eye, no shading, no gradient, no texture (the owner, November 28, 2026: "no grey, just black and white logos/faces/models etc."). An avatar, a character a person wears or lives with, may take any color the person chooses (the owner, December 1, 2026); every color offered reads in both themes, and the theme's ink and paper are its default. The only colors on the mascot are the ones the owner has named (a bandana, the orangutan's hair, the beret, the coin's brass, the rank brass). The mark stays exactly as today's mark (src/assets/img/mark/mark.svg; the owner, November 28, 2026: "we aren't doing pixel art at all vector", and "close to the original logo"). Everything is vector; nothing imitates pixels. The rules below apply to objects only: items, badges, bosses' gear and quarters pieces; never to a face or a character.


- **One light, top left, 45 degrees, slightly in front.** Every highlight and every shadow agrees with it.
- **Three tones for a form, never more:** the base; a shadow on the side away from the light (base mixed 22 percent toward ink); a highlight on the side toward it (base mixed 18 percent toward paper). Fabric and fur use soft-edged shadow shapes; metal and lenses use a hard highlight and a hard reflected light.
- **A contact shadow** where a form sits on another (a hat on a head, a hand on a keyboard): ink at 18 percent, 1 to 2 units, following the edge.
- **Grounding in the quarters.** Every thing that stands casts two shadows onto what it stands on (the floor, a desk, a shelf): a tight contact shadow at its base and a short cast shadow joined to it, falling to the lower right, away from the light. A hung thing casts on its wall, down and right. Ink by day; by night black and denser, so it still reads at 1.15:1 against its surface or the dark page. Where a wall meets the floor, a soft occlusion band. The kit draws all of it (art/quarters/iso/kit.mjs) and iso/kit-check.mjs measures it.
- **No gradients across a whole form.** Gradients only inside metal, glass and the GuerillaCoin's brass, and only as 2 to 3 stops.
- **No drop shadows** under a drawing; the page gives any shadow a card needs.

## 4. Sizes and the detail ladder

| Size | What it keeps |
|---|---|
| 16 px | Silhouette and the one feature that names it (the bandana's knot, the beret's tilt). Flat: base tones only, no shading, no outline under 1 px. |
| 24 to 32 px | Silhouette, main features, one shadow tone. |
| 48 to 64 px | All forms, base and shadow, the key highlight. |
| 96 to 128 px | Full detail: three tones, contact shadows, stitching, keycap legends as shapes. |
| 192 px and up | Full detail plus texture where it earns its place (fur strands at the edge, wood grain). |

A drawing has its own versions for 16, 32 and 96 where the ladder says it changes; each is drawn, not scaled. A small version is the SAME drawing with detail taken away, never a new simplified design: a face keeps its mask, its eye in its place and the main curve of its mouth at every size, thickened to survive, and loses only inner lines (nostrils, teeth, inner brow). The owner, November 28, 2026, on small heads rebuilt as blocks: "why do some of these look like a dang cyclops? this isnt right at all." Every size is checked side by side and overlaid with today's drawing at that size.

## 5. Weights and corners

- **Outline:** 3 units at 96, 2 at 48, 1.5 at 24; never thinner than 1 px as shown.
- **Inner lines** (folds, seams): 60 percent of the outline.
- **Line weight by rank.** Every line has one of three ranks, and the weight follows the rank:

  | Rank | What | Weight | Below the threshold |
  |---|---|---|---|
  | Outline | the outer silhouette of a thing, where it meets the ground or what stands behind it | 100 percent | never under 1 px as shown |
  | Inner | edges inside a thing: where two faces meet, seams, mullions, panel, plank and stone lines | 60 percent | kept |
  | Fine | marks: key grids, grain, a screen's text, a weave, a page's lines | 40 percent | dropped where it would show under 1 px (so never at room scale, and never at 48 px tall) |

  In the isometric quarters the kit does this (art/quarters/iso/kit.mjs, lineWeights): faces are stroked at the inner weight, every thing gets an outline ring round its silhouette that brings its outer edge to the full weight, and a fine line is left out when it would be under 1 px. Rooms, things and the outsides take one rule: the outline is 1 at the room scale (S = 32) and grows with the scale. iso/kit-check.mjs measures it on every board.
- **Corners:** 2 units on hard objects (keycaps, buckles), 4 on soft ones (cloth, caps); fur and skin have no hard corners.
- **Ends:** round caps and joins, except on hard machined edges.

## 6. Color and the two themes

- **Tokens.** Every color comes from a named token in art/tokens (ink, paper, and the material colors: canvas, olive, leather, brass, steel, wood, fur tones). No color is typed into a drawing.
- **Ink and paper follow the viewer's theme** (CLAUDE.md) for the mascot, and are the default for an avatar. An avatar's or a quarters item's colors may be any a person chooses (the owner, December 1, 2026), and every color offered must read in both themes. The mascot's colors that keep their color are only the ones the owner has named: the bandana, the orangutan's hair (#B0521F), the beret's red and gold, the GuerillaCoin's brass, and the rank insignia's brass (#A27A0C).
- **Dark theme.** A face or character swaps ink and paper, as today, and nothing else; its shapes are drawn so every feature still reads when swapped (the eye built for dark, E1, is a shape that stays an eye, not a colored iris). Objects keep their material colors and are checked on both grounds. In the dark quarters a room reads by value: the floor sits under the walls, the walls under the lit faces of what stands in them; a dark machine (iron, steel) catches a thin rim of light on its upper-left edges; a window seen from inside is a deep night blue with a soft glow at its head; a lamp lays a warm pool. iso/kit-check.mjs measures each.
- **Contrast.** Each drawing's outer edge at least 3:1 against both grounds; features that carry meaning (an eye, a rank's chevrons) at least 3:1 against their own surroundings.

## 7. Motion

Only where it shows something (a blink, a coin turning, a boss's hit), drawn with anime.js, the site's own copy. Every motion has a still frame that reads alone, and with reduced motion only the still frame shows.

## 8. Checks before the owner sees a piece

Run by art/check.mjs on every drawing, at every size, in both themes:

- fits every head it can be worn on, in every expression (check-depot-fit's rules);
- outer-edge contrast against both grounds; meaning-carrying parts against their own;
- no path with a point closer than 0.25 units to the next, no zero-length segment, no unclosed fill;
- file size under the budget for its kind (an item under 6 KB, a character under 16 KB, the mark under 8 KB at each size);
- a picture at each size compared with the last approved one, with the difference shown on the board.

## 9. The review

Before any board goes to the owner, the session lead looks at every face as a face, at full size, and asks whether a stranger would see anything wrong in it: an eye in the wrong place, a shape that reads as a growth, a body that reads as a block. Geometry that passes the checks can still fail this; the owner caught two such faults on November 28, 2026 (a far eye behind the head, then a far eye on the bridge of the nose).


Every family comes to the owner as a design page: each piece at 16, 32, 64 and 192 px, in light and dark, on every head it can be worn on, beside today's drawing where there is one; variants side by side for key pieces; the checks' results under each. The owner's answer is recorded in the family's plan, and only then is it wired into the site, as an ordinary release.

## 10. The phases

0. This standard, the master mark redrawn (E6), the eye and the face built for dark (E1), the logo rules (E4). The owner, November 28, 2026, on a first draft that drew a new head: "this is not anywhere near what i wanted I wanted close to the original logo." The master mark is today's mark, redrawn as clean paths of the same design (same silhouette, proportions, profile, grin, eye, bandana and keyboard body) with only its quality improved; never a new character. The same holds for every existing drawing: refine, do not reinvent, unless the owner asks for a new one.
1. The ten characters finished in the style, the far eye as a choice for large pictures (E2), the mandrill (J23).
2. The 72 items by family (C1 to C6).
3. The Supply Depot page (B1 to B24, D1), its purchase records first.
4. Badges (H9) and bosses (J6).
5. Quarters, board 2 (D2, decisions 49 to 79).
6. The Torso and Keyboard slots (E3).
