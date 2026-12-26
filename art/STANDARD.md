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
6. **It is original.** Drawn fresh for the site; no trace of another drawing, logo or stock art. The master mark is redrawn as new paths of its own existing design for this reason (E6), keeping the design exactly. That design began as a machine-made picture, which was then drawn over (`design/brand/source/first-picture.png`).
7. **It has character.** A face that looks like someone; an object that looks like it was made, worn and used. This is the owner's eye, not a measure: key pieces come with two or three variants.

## 2. Construction

- **The grid.** Every drawing is built on a 96-unit square (characters and the mark), a 48-unit square (items, badges) or a 24-unit square (insignia, icons-like pictures). Keylines: a circle of 88, a square of 80, guides at 8-unit steps. Optical overshoot of 1 to 2 units for round shapes.
- **Shapes before lines.** Forms are filled shapes; an outline is only where two forms meet or a form meets the ground. No stroke-only drawing except fine detail.
- **One library of parts.** Heads, brows, eyes, ears, muzzles, hands, fingers, keycaps, cloth folds, stitching, metal shine, wood grain, straps and buckles are drawn once, in art/parts/, and every piece uses them. A part is fixed once and every piece that uses it is fixed.
- **Code, not hand-placed points.** Each drawing is a module that writes its SVG from the parts and its own shapes (as art/depot/draw.mjs does), so it can be redrawn at every size and theme and checked.

## 3. Light and shading

The mark (the logo), the mascot, and every face and character the site draws for itself are black and white only: ink and paper, two values, no grays, no mid tones, no tinted eye, no shading, no gradient, no texture (the owner, November 28, 2026: "no grey, just black and white logos/faces/models etc."). An avatar, a character a person wears or lives with, may take any color the person chooses (the owner, December 1, 2026); every color offered reads in both themes, and the theme's ink and paper are its default. The whole body of a person's own character may also carry a second tone of its coat (the owner, December 25, 2026: "yes to the second tone and the six builds"): the far arm and leg are a step from the coat toward the paper, and a lock or two on the near side at large sizes (`lib/og/body.js`, `plans/gorilla-body.md`). Its head stays in two values, and so do the mark and the mascot. The only colors on the mascot are the ones the owner has named (a bandana, the orangutan's hair, the beret, the coin's brass, the rank brass). The mark stays exactly as today's mark (src/assets/img/mark/mark.svg; the owner, November 28, 2026: "we aren't doing pixel art at all vector", and "close to the original logo"). Everything is vector; nothing imitates pixels. The rules below apply to objects only: items, badges, bosses' gear and quarters pieces; never to a face or a character.


- **One light, top left, 45 degrees, slightly in front.** Every highlight and every shadow agrees with it.
- **Three tones for a form, never more:** the base; a shadow on the side away from the light (base mixed 22 percent toward ink); a highlight on the side toward it (base mixed 18 percent toward paper). Fabric and fur use soft-edged shadow shapes; metal and lenses use a hard highlight and a hard reflected light.
- **A contact shadow** where a form sits on another (a hat on a head, a hand on a keyboard): ink at 18 percent, 1 to 2 units, following the edge.
- **No gradients across a whole form.** Gradients only inside metal, glass and the GuerillaCoin's brass, and only as 2 to 3 stops. The camp in the footer is the one exception (the owner, December 23, 2026): its sky, glow, and haze, and the edge of moonlight and firelight on the gorilla at night (`plans/footer.md`).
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
- **Corners:** 2 units on hard objects (keycaps, buckles), 4 on soft ones (cloth, caps); fur and skin have no hard corners.
- **Ends:** round caps and joins, except on hard machined edges.

## 6. Color and the two themes

- **Tokens.** Every color comes from a named token in art/tokens (ink, paper, and the material colors: canvas, olive, leather, brass, steel, wood, fur tones). No color is typed into a drawing.
- **Ink and paper follow the viewer's theme** (CLAUDE.md) for the mascot, and are the default for an avatar. An avatar's or a quarters item's colors may be any the site offers (the owner, December 1 and 13, 2026), and every color offered must read in both themes: the rules a color keeps are data (`lib/og/palette.js`), and a color on a part moves the tones of that part's cloth and nothing else (`lib/og/dye.js`). The mascot's colors that keep their color are only the ones the owner has named: the bandana, the orangutan's hair (#B0521F), the beret's red and gold, the GuerillaCoin's brass, and the rank insignia's brass (#A27A0C).
- **Dark theme.** A face or character swaps ink and paper, as today, and nothing else; its shapes are drawn so every feature still reads when swapped (the eye built for dark, E1, is a shape that stays an eye, not a colored iris). Objects keep their material colors and are checked on both grounds.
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

## 11. The Shop's portraits

Added December 12, 2026, from `plans/shop-items.md`, which the owner approved as recommended that day. A portrait is the item alone, as a thing, at the level of the GuerillaCoin, the service mark and the achievements medal. It is what a card in the Shop, a row in Your items, a listing on the Trading Post and a line in the Pay book show. A thing that is worn has a worn drawing too, which sits on the picture; a thing that is not worn has only its portrait. Numbers are units on the 48 grid unless a size is named.

**The box**

- Drawn on a 48 grid. The 96 and 112 px sizes show that grid larger; 24 px is a drawing of its own on a 24 grid.
- A live area of 44, with 2 units of margin on every side. Keylines: a circle of 40 for round things, a square of 36, a wide box of 44 by 28, a tall box of 28 by 44.
- The long side of the drawing is at least 36 units. A portrait never floats small in its box.
- Centered by eye: a tilted thing or a thing with a cord is placed by its mass.
- Nothing around it: no ground, no slab, no landscape, no head, no letters set beside it, no drop shadow, no halo.

**The line**

- The outline is `#3A2E12`, 2 units wide, with round joins and round ends. At 24 px it is 1.5 units.
- Inner lines (seams, folds, stitching) are 1.2 units, in the shaded tone or the outline's color, and are left out below 48 px.
- A cord, a wire or a rim is its color over a wider dark line, so it is outlined on both sides.
- No line is thinner than 1 px at the size shown.

**Tone and light**

- One light, from the top left. A form has three tones: its base, a lit tone (18 percent toward `#FFF8EC`) and a shaded tone (22 percent toward `#1A0E06`). The kit makes them; none is typed by hand.
- The shade is one shape on the lower right; the light is one shape or one line on the upper left.
- A gradient only inside metal and glass, of two or three stops.

**Color and the two themes**

- A portrait's colors are fixed and its own: no `currentColor`, no `var()`, no class. This is the one place where section 6's rule that a drawing is made for each theme gives way: a portrait is the same drawing in both.
- In each theme, on the page and on a card, the body, the outline or the rim is told apart at 3:1 or better.
- A dark thing carries a rim light. When the body is under 3:1 against the dark card, a line of the body mixed 50 percent toward white runs just inside the outline, cut to the form's own shape so none of it shows outside. There is no white edge.
- The red beret keeps its red and gold. A partner's keyboard is never drawn in the repository; its portrait is made from its definition by the same code.

**The sizes**

| Size | What it keeps |
|---|---|
| 96 and 112 px | Everything: three tones, inner lines, stitching, a glint |
| 48 px | The same drawing. It must still read with its inner lines gone. |
| 24 px | Its own drawing: the outline, the base colors and the one feature that names it. Flat. |

**Character and difference**

- A thing a hand holds is tilted 5 to 8 degrees. A house, a backdrop, a plate on a wall and a ring stay upright or nearly.
- No two portraits on a shelf may look alike: at 48 px, any two differ in at least 8 percent of their pixels. A color variant differs by its color; a part is drawn as that part.
- No words in a drawing. A legend is a shape.

**What stays as it is**

- The mark, the mascot and every character are black and white (section 3). Pets are characters and keep ink and paper.
- The worn drawing keeps its place on the head and its paper halo, which follows the theme. Its edge line is the family's outline, `#3A2E12` (release F). In the dark theme, where that outline cannot be seen, a material that does not itself stand 3:1 from the dark grounds takes the rim light as its edge (`art/depot/items1/kit.mjs`, `edge`).

**How it is made and held**

- Written by script from one kit (`art/shop/kit.mjs`), never placed by hand. `scripts/shop-art.mjs` writes the site's copy and `art/shop/drawn.js`.
- Under 6 KB on the 48 grid and under 3 KB at 24 px. No point closer than 0.25 units to the next, no zero-length segment, every fill closed.
- `npm run shop-art` (`scripts/check-shop-art.mjs`) holds every rule above that can be measured. Every item the Shop sells or awards has its portrait; the list of those still to draw is gone (release F).
