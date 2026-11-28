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
6. **It is original.** Drawn fresh for the site; no trace of another drawing, logo or stock art (the master mark is redrawn from scratch for this reason: E6).
7. **It has character.** A face that looks like someone; an object that looks like it was made, worn and used. This is the owner's eye, not a measure: key pieces come with two or three variants.

## 2. Construction

- **The grid.** Every drawing is built on a 96-unit square (characters and the mark), a 48-unit square (items, badges) or a 24-unit square (insignia, icons-like pictures). Keylines: a circle of 88, a square of 80, guides at 8-unit steps. Optical overshoot of 1 to 2 units for round shapes.
- **Shapes before lines.** Forms are filled shapes; an outline is only where two forms meet or a form meets the ground. No stroke-only drawing except fine detail.
- **One library of parts.** Heads, brows, eyes, ears, muzzles, hands, fingers, keycaps, cloth folds, stitching, metal shine, wood grain, straps and buckles are drawn once, in art/parts/, and every piece uses them. A part is fixed once and every piece that uses it is fixed.
- **Code, not hand-placed points.** Each drawing is a module that writes its SVG from the parts and its own shapes (as art/depot/draw.mjs does), so it can be redrawn at every size and theme and checked.

## 3. Light and shading

- **One light, top left, 45 degrees, slightly in front.** Every highlight and every shadow agrees with it.
- **Three tones for a form, never more:** the base; a shadow on the side away from the light (base mixed 22 percent toward ink); a highlight on the side toward it (base mixed 18 percent toward paper). Fabric and fur use soft-edged shadow shapes; metal and lenses use a hard highlight and a hard reflected light.
- **A contact shadow** where a form sits on another (a hat on a head, a hand on a keyboard): ink at 18 percent, 1 to 2 units, following the edge.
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

A drawing has its own versions for 16, 32 and 96 where the ladder says it changes; each is drawn, not scaled.

## 5. Weights and corners

- **Outline:** 3 units at 96, 2 at 48, 1.5 at 24; never thinner than 1 px as shown.
- **Inner lines** (folds, seams): 60 percent of the outline.
- **Corners:** 2 units on hard objects (keycaps, buckles), 4 on soft ones (cloth, caps); fur and skin have no hard corners.
- **Ends:** round caps and joins, except on hard machined edges.

## 6. Color and the two themes

- **Tokens.** Every color comes from a named token in art/tokens (ink, paper, and the material colors: canvas, olive, leather, brass, steel, wood, fur tones). No color is typed into a drawing.
- **Ink and paper follow the viewer's theme** (CLAUDE.md). The colors that keep their color are only the ones the owner has named: the bandana, the orangutan's hair (#B0521F), the beret's red and gold, the GuerillaCoin's brass, and the rank insignia's brass (#A27A0C).
- **Drawn for dark, not inverted.** Today's dark theme swaps ink and paper, so the gorilla's fur turns white and the drawing reads as a different animal. Each character and item has a dark version decided on its design page: the fur, cloth and objects keep their value order (dark fur stays darker than the face), lifted off the dark ground by a rim of light on the edge toward the light and a ground-tinted inner shadow. The eye is built for dark (the owner's answer E1): a lit iris and a catchlight, so it reads on a dark face.
- **Contrast.** Each drawing's outer edge at least 3:1 against both grounds; features that carry meaning (an eye, a rank's chevrons) at least 3:1 against their own surroundings.

## 7. Motion

Only where it shows something (a blink, a coin turning, a boss's hit), drawn with anime.js, the site's own copy. Every motion has a still frame that reads alone, and with reduced motion only the still frame shows. Motion that runs while a person types (the on-screen keyboard, the hand guide; art/keyboards) stays quieter than the text: at most 2 px of travel and 45 percent of light, and under reduced motion it holds still.

## 8. Checks before the owner sees a piece

Run by art/check.mjs on every drawing, at every size, in both themes:

- fits every head it can be worn on, in every expression (check-depot-fit's rules);
- outer-edge contrast against both grounds; meaning-carrying parts against their own;
- no path with a point closer than 0.25 units to the next, no zero-length segment, no unclosed fill;
- file size under the budget for its kind (an item under 6 KB, a character under 16 KB, the mark under 8 KB at each size; a whole figure wearing a garment under 16 KB below 192 px and 24 KB from 192 px; a quarters outside scene under 32 KB, a room under 96 KB: the owner, November 28, 2026; a keyboard on the desk under 24 KB (the room with it under 96 KB), its Depot card, its showcase and a figure with it slung on the back under 24 KB, the live keyboard's skin under 56 KB, a pair of hands under 12 KB);
- a picture at each size compared with the last approved one, with the difference shown on the board.

## 9. The review

Every family comes to the owner as a design page: each piece at 16, 32, 64 and 192 px, in light and dark, on every head it can be worn on, beside today's drawing where there is one; variants side by side for key pieces; the checks' results under each. The owner's answer is recorded in the family's plan, and only then is it wired into the site, as an ordinary release.

## 10. The phases

0. This standard, the master mark redrawn (E6), the eye and the face built for dark (E1), the logo rules (E4).
1. The ten characters finished in the style, the far eye as a choice for large pictures (E2), the mandrill (J23).
2. The 72 items by family (C1 to C6).
3. The Supply Depot page (B1 to B24, D1), its purchase records first.
4. Badges (H9) and bosses (J6).
5. Quarters, board 2 (D2, decisions 49 to 79).
6. The Torso and Keyboard slots (E3).

## 11. Blends

A garment and a keyboard, or a garment and the G board, are one picture, not two layers (the owner, phase 6). art/slots/figures.mjs draws these rules once for every garment.

- **The garment wraps the board.** Its front edge runs from the collar down to the case and goes behind it; the cloth tucks under the case's edge with a thin line in its darkest tone. The case sits in the body, not on it.
- **The case presses the cloth.** It casts a soft shadow on the cloth, down and to the right, in the cloth's own shadow tone by the rule of section 3, and the cloth folds where the case presses (a shade and its lit edge) from 64 px up.
- **A sling holds it.** From 64 px up a strap runs from the shoulder to the case's top left corner, in the garment's strap material, with a brass ring. Shadows, folds and the sling stay a stroke's width inside the silhouette, so the fur's ink edge still meets the page.
- **The G stays a G.** With a garment on, the G board's case is drawn with its bar cut out of it, so the bar is an opening, never a shape laid on top: the cloth shows through it in its shadow tone, and the cut ends on the case's right edge, which runs on from the bar's lower corner as one line, as in the bare mark. Nothing of the bar shows outside the case. With no garment the bar shows the body (the orangutans' warm hair).
- **The collar meets the head.** The garment's neckline rises in front to tuck under the jaw, which is drawn over it, and has no keyline: no fur or paper shows between the collar and the head.
- **Color.** Ink and paper go with every garment. Each garment has a recommended keycap set and case (the board lists them), but any set may go on any garment, and every pair is checked.
- **The body holds the G board** (the owner, November 28, 2026): the full keyboard is never in the body. It shows on the desk, as the live keyboard's skin, in a profile showcase and slung on the back (art/keyboards). Wherever it is drawn, every key sits inside the case with an even margin, the corner keys clear of the radius, and a check measures every key against the case outline at each size it is shown.
- **Size.** A whole figure wearing a garment is held to 16 KB below 192 px and 24 KB from 192 px.
- **Small sizes.** At 48 px and under the garment keeps only its color and collar, the sling and the folds drop, and the G board still reads.
