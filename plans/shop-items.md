# The Shop's items: an audit, a standard, and the order of the redraw

Written December 12, 2026. Nothing here is built on the site. The samples and their script are in `art/shop/`, which is never served.

The owner, December 11, 2026: "Have the same fable agent that worked on creating the achievements icon and service book icon evaluate and develop a plan to make all items in the supply depot world class and best in class."

The board, with today's drawings beside redrawn samples of each kind in both themes, is a private page: https://claude.ai/artifact/GUc45bkhYpFzNHMGCkMrGL (a picture of it is `art/shop/board.png`)

This plan continues `plans/service-mark-and-books.md` and follows `art/STANDARD.md`. The Supply Depot is becoming the Shop at `/you/shop/`, a flat page that shows only what can be bought or earned (`plans/back-to-2d.md`); this plan says "the Shop" throughout and changes nothing about that page's layout.

## 1. The level to reach

Three drawings set it: the GuerillaCoin, the service mark (the field logbook, `art/service/`), and the achievements medal (`art/honor-mark/`, served as `depotArt.honor`). The owner approved each from a board. What they share:

- **Each is a thing, drawn alone.** The logbook is a book with a brass corner and a pencil in its spine. Nothing stands around it.
- **Each fills its box.** The logbook's long side is about 44 of 48 units.
- **One dark warm outline**, `#3A2E12`, 2 units wide on a 48 grid, with round joins.
- **Three tones to a form** and one light from the top left: a base, a lit tone and a shaded tone, as shapes and not as blur. A gradient only inside metal.
- **Colors of its own, fixed.** No `currentColor`, no `var()`, no class a theme could restyle. The same drawing sits on paper and on ink, and is measured on both.
- **Each size is its own drawing.** At 16 and 24 px the medal drops its struck head and keeps a plain face with a boss, because a head that small is a speck.
- **A slight tilt**, about 6 degrees, so it looks set down by a hand.
- **A gate holds it** (`scripts/check-service-mark.mjs`): the generated file is fresh, each size is under its budget, the body or the outline is told apart from the page and from a card at 3:1 in both themes, and the build hides or names every copy.

## 2. What the Shop sells and awards

Counted from the catalogs on December 12, 2026 (`engine/depot-catalog.js`, `engine/keyboard-catalog.js`, `engine/quarters.js`). The numbers are the catalogs' own and will move; the gate counts them again.

| Part | Kind | Items | How a card draws it today |
|---|---|---|---|
| You | Head | 17 | Worn on the gorilla's head |
| You | Face | 15 | Worn on the head |
| You | Neck | 13 | Worn on the head |
| You | Back | 11 | Worn on the head |
| You | Flag | 9, and 249 country flags | On a pole behind the head |
| You | Face and body (Looks) | 12 | On the head, closer |
| Your picture | Frame | 16 | A ring around the head |
| Your picture | Bandana | 21 | On the head, closer |
| Your picture | Background | 11 | A scene, 112 by 112 |
| Your picture | Nameplate | 7 | A strip with bars for words |
| Typing | Cursor | 10 | "Aa" and the cursor beside it |
| Typing | Personal best effect | 23 | A still frame |
| Keyboards | Boards | 10 | A keyboard from above |
| Keyboards | Keycaps, cases, artisan keys, cables, wrist rests, profiles, voices, lights, desk mats | 39 | A whole keyboard from above |
| Quarters | Furniture and things | 55 | The thing alone |
| Quarters | Walls and floors | 14 | A flat swatch |
| Quarters | Outside | 16 | The thing on a slab of roof or a strip of ground |
| Quarters | Pets and their homes | 21 | The animal in black and white; the home in color |
| Quarters | Kinds and styles | 25 | A small landscape with the house in it |
| Quarters | Art frames | 6 | A frame |

Where each is seen, and how large:

| Place | Size |
|---|---|
| A Shop card | 112 px square (a scene 112 by 70) |
| Your items (Your cache), a row and its sheet | 96 px, and 48 px in the short list |
| The Trading Post, a listing | 48 to 120 px |
| The picture and a public page | Worn, on a picture of 96 px and up |
| A line in the Pay book, a trade, a notice | 24 px, where a mark is wanted (none is drawn today) |

## 3. What falls short, and why

Every shelf was opened and photographed at 1280 px in the light theme and the dark theme, from the build of December 12, 2026, with accounts on. The share figures below were measured on those pictures: the colored pixels of the item against the whole art box of its card.

**The finding that matters most: on most cards the thing for sale is not what the eye sees.** A gear card is a 112 px picture of the gorilla's head, and the product is a small part of it.

| Kind | The item's size inside a 112 px card | Its share of the card |
|---|---|---|
| Head (the red beret) | 69 by 24 px | 10 percent |
| Back (the canteen) | 39 by 90 px | 7 percent |
| Flag | 31 by 105 px | 6 percent |
| Cursor (the pencil) | 8 by 43 px | 3 percent |
| Neck (the compass) | 41 by 24 px | 2 percent |
| Face (aviators) | 38 by 9 px | 1 percent |
| Looks (the key cap tattoo) | 16 by 16 px | 1 percent |

The logbook fills about 60 percent of its box. A buyer comparing the brass monocle with the silver one is comparing six pixels.

Kind by kind:

| Kind | Level | What falls short |
|---|---|---|
| Keyboard parts (39) | Wrong | The four cables show the same keyboard with no cable in sight. The four artisan keys, the two wrist rests, the two profiles and the three voices are the same picture within each shelf, or nearly. A person cannot see what the coins buy. |
| Head, Face, Neck, Back (56) | Far below | The item is 1 to 10 percent of the card. No shared outline: some items have a dark edge, some none. The toothpick, the grass stem, the earring and the scars are a few pixels. |
| Looks (12) | Far below | The same, and the three face paints are drawn at a different zoom from the rest of the shelf. |
| Flags (9 and 249) | Below | The cloth is 30 px wide beside a 70 px head. |
| Bandanas (21) | Below | Twenty-one heads that differ by a band of color. The patterns (paisley, key caps, star field) cannot be read. |
| Frames (16) | Near | The ring reads. The head inside it competes with it, and thin rings (contour lines) fade. |
| Backgrounds (11) | Below | In the light theme they are washed toward the paper and read as fog; in the dark theme as mud. Supply crates carries the letters "KE" cut by the card's edge, which breaks the rule that text is never cut off. |
| Nameplates (7) | Below | A strip 16 px tall in a 112 px box: 14 percent of the card, the rest empty. |
| Cursors (10) | Below | An 8 px cursor beside the letters "Aa", which are the largest thing on the card and are not for sale. |
| Effects (23) | Below | Thin marks on an empty card, set to one side. Flares and fireworks have no outline and thin out on paper. |
| Boards (10) | Near | Clean and true to the keyboard a person types on. Flat, with no depth and no outline of the family, and half the card is empty. |
| Furniture (55) | Closest | These are things drawn alone, with an outline and tones, and they read at a glance. Their outline is black, not the family's warm dark. In the dark theme each wears a white edge like a sticker. The eight rugs are slivers at the foot of the card (17 percent). The hammock stands on a drop shadow, which the standard forbids. |
| Outside (16) | Near | Each stands on a brown wedge of roof or a green strip, so a weather vane reads as an arrow on a tent. |
| Walls and floors (14) | Below | Flat swatches at mixed scales: the checkerboard is four squares, the herringbone forty. No edge in the dark theme, so the stone and the whitewash run into the card. |
| Kinds and styles (25) | Below | The house, which is the product, is about 15 px wide in a landscape of sky, hills and water. In the dark theme the scene turns to night and the house nearly disappears. |
| Pets (15) and homes (6) | Mixed | The animals are black and white, as the standard asks of every character, and that is right. The gecko, the fish and the fruit bat lose their inner lines and read as blots at card size. The homes are in color and near the level. |
| Art frames (6) | Near | Fine as drawn; the family's outline is missing. |

Faults that cross every kind:

1. **No one line.** The coin, the medal and the logbook share `#3A2E12`. The gear uses the theme's ink, a few colors of its own, or nothing; the quarters use black with a white halo.
2. **No small size.** Nothing is drawn for 24 px, so a list that wants a mark (the Pay book, a trade) has none, and the 48 px row in Your items is the 112 px picture made smaller.
3. **Two rules for the dark theme.** Gear swaps ink and paper; furniture keeps its colors and adds a white edge; backgrounds are redrawn as night.
4. **Greyed drawings.** "Not on sale today" fades a drawing with opacity, which flattens its tones.
5. **No gate for the look.** `depot`, `depot-fit`, `keyboards`, `quarters-items` and `pets` check that an item exists, fits a head and is under its size. None checks an outline, a fill, a tone, or that two cards can be told apart.

## 4. The answer: every item gets a portrait

A wearable item has two drawings, and today only one exists.

- **The worn drawing** sits on the picture. It exists, it fits ten heads (`check-depot-fit`), and it stays.
- **The portrait** is new: the item alone, as a thing, at the medal's level. It is what a Shop card, a row in Your items, a Trading Post listing and a Pay book line show.

The Shop already puts a large picture beside the shelves, and choosing a card already tries the item on. So the card can show the thing and the picture can show it worn, and neither has to do both jobs.

An item that is not worn (a keyboard part, a rug, a wall, a house) has one drawing, its portrait.

## 5. The standard every portrait meets

This is `art/STANDARD.md` made exact for the Shop's items. Release A adds it to that file as a section. Numbers are units on the 48 grid unless a size is named.

**The box**

- Drawn on a 48 grid. The 96 and 112 px sizes show that grid larger; 24 px is a drawing of its own on a 24 grid.
- A live area of 44, with 2 units of margin on every side. Keylines: a circle of 40 for round things, a square of 36, a wide box of 44 by 28, a tall box of 28 by 44.
- **Fill:** the long side of the drawing is at least 36 units. A portrait never floats small in its box.
- Centered by eye: a tilted thing or a thing with a cord is placed by its mass, not its bounding box.
- Nothing around it: no ground, no slab, no landscape, no head, no letters set beside it, no drop shadow, no halo.

**The line**

- The outline is `#3A2E12`, 2 units wide, with round joins and round ends. At 24 px it is 1.5 units.
- Inner lines (seams, folds, stitching) are 60 percent of the outline, 1.2 units, in the shaded tone or the outline's color. They are left out below 48 px.
- A cord, a wire or a rim is its color over a wider dark line, so it is outlined on both sides.
- No line is thinner than 1 px at the size shown.

**Tone and light**

- One light, from the top left. A form has three tones: its base, a lit tone (the base mixed 18 percent toward `#FFF8EC`) and a shaded tone (22 percent toward `#1A0E06`), as `fixedTones` in `art/tokens.mjs` makes them. No tone is typed by hand.
- The shade is one shape on the lower right; the light is one shape or one line on the upper left. Cloth takes soft-edged shapes; metal and glass take a hard glint.
- A gradient only inside metal and glass, of two or three stops.

**Color and the two themes**

- A portrait's colors are fixed and its own. No `currentColor`, no `var()`, no class.
- Colors come from `art/tokens.mjs`. A new material is added there, once.
- **The same drawing in both themes.** In each theme, on the page and on a card, the body or the outline is told apart at 3:1 or better.
- **A dark thing carries a rim light.** The outline is lost on a dark card (1.3:1). So when the body is under 3:1 against the dark card, a line of the body mixed 50 percent toward white runs inside the outline, at 3:1 or better. The navy beret on the board shows it: navy is 1.5:1 on the dark card and its rim is 6.3:1.
- The red beret keeps its red and gold. A partner's keyboard is never drawn in the repository; its portrait is made from its definition by the same code that draws every keyboard.

**The sizes**

| Size | What it keeps |
|---|---|
| 96 and 112 px | Everything: three tones, inner lines, stitching, a glint |
| 48 px | The same drawing. It must still read with its inner lines gone. |
| 24 px | Its own drawing: the outline, the base colors and the one feature that names it (the beret's star, the compass's needle). Flat, with no inner line. |

**Character and difference**

- A thing a hand holds is tilted 5 to 8 degrees. A house, a backdrop, a plate on a wall and a ring stay upright or nearly.
- **No two portraits on a shelf may look alike.** At 48 px, any two of a kind differ in at least 8 percent of their pixels. A color variant differs by its color; a part (a cable, a key, a rest) is drawn as that part.
- No words in a drawing. A legend is a shape.

**What stays as it is**

- The mark, the mascot and every character are black and white (`art/STANDARD.md`, section 3). Pets are characters, so the animals keep ink and paper; only their inner lines are thickened to survive a card.
- The worn drawings keep their place on the head. Release F brings their line to the family's.

**Cleanliness and budget**

- Under 6 KB at 48 and 96 px, under 3 KB at 24 px. No point closer than 0.25 units to the next, no zero-length segment, every fill closed.
- Written by script from a shared kit, never placed by hand, so a fix to a part reaches every portrait that uses it.

## 6. The samples

`node art/shop/draw.mjs` writes nineteen samples, one or two of each kind, to `art/shop/`: the red beret and the navy beret, aviators, the compass on a cord, the canteen, the green camp flag, the key cap tattoo, the rope frame, the olive drab bandana, the Mountain pass background, the brass nameplate, the pencil cursor, the red signal flare, the 60 percent keyboard, the red coiled cable, the jungle leaf artisan key, the red rug, the stilt hut and the bamboo slats wall. Four have a 24 px drawing of their own.

They are samples for the owner's eye and not final art. What is known to be unfinished in them:

- The red beret is 2.8:1 on the dark card, just under the line. It needs the rim light the navy beret has.
- The keyboard is 6,119 bytes, at the edge of the budget. The kit should draw keys as one path a row.
- The bandana is plain beside the others. A pattern (paisley, key caps) will carry it; the olive one may want a knot.
- Only four have a 24 px drawing.

## 7. The redraw order

By how wrong a card is today, then by how many people see it.

| Order | Kind | Items | Why here |
|---|---|---|---|
| 1 | Keyboard parts | 39 | The card does not show the thing. One drawing a part (a cable, a keycap set, a case, a rest, a mat) with colors as data, so about nine drawings make thirty-nine portraits. |
| 2 | Boards | 10 | The same kit; the board from the front and a little above, with depth. |
| 3 | Head, Face, Neck, Back | 56 | The largest gap between the price and what is shown. Hand work: each is its own thing. |
| 4 | Flags | 258 | One pole and one cloth, drawn once. The nine camp flags are colors and emblems; the 249 country flags lay their existing art on the cloth by rule. |
| 5 | Looks | 12 | Tattoos as flash cards. Beards, mustaches and scars: decision 3. |
| 6 | Bandanas, Frames | 37 | One folded cloth with twenty-one fabrics; sixteen rings without a head. |
| 7 | Nameplates, Cursors, Effects, Backgrounds | 51 | Each kind has one template: a plate, a tool, a burst, a framed backdrop. |
| 8 | Rugs, Walls and floors, Kinds and styles | 47 | Rugs seen whole; walls as sample chips at one scale; houses as things. |
| 9 | Furniture, Outside, Pet homes, Art frames | 83 | Already close. Re-inked to the family's line, the white edge and the slabs removed, shade shapes checked. |
| 10 | The worn drawings | about 140 | Brought to the same line and tones, head by head, under `check-depot-fit`. |

## 8. The gate

A new gate, `scripts/check-shop-art.mjs`, with the npm script `shop-art`, built the way `check-service-mark.mjs` is. It reads `lib/og/shop-art.js`, which `scripts/shop-art.mjs` writes from `art/shop/`.

Node, always:

- **A. Fresh.** The generated file is what the script writes from the drawings. A stale file fails.
- **B. Every item has its portrait.** Each id the catalogs sell or award has a drawing at 24, 48 and 96 px. Until the redraw is done, `scripts/lib/shop-art-todo.json` lists the ids still on their old drawing. That list only gets shorter: an id added to a catalog without a portrait fails, and so does an id put back on the list.
- **C. Budget and fixed colors.** Each size is under its budget; no `<title>`, `<text>`, `currentColor`, `var(` or `class=`.
- **D. The line.** The outline's color and width are the standard's, read from the drawing.
- **E. Both themes.** From the body, outline and rim each drawing declares: told apart at 3:1 on the page and on a card, light and dark. A body under 3:1 on the dark card must declare a rim.
- **F. Clean paths.** The point rules of section 5.

With Chromium (`GT_CHROMIUM_PATH`), no site needed:

- **G. Fill and margin.** Each portrait is drawn at 96 px; its painted box has a long side of at least 75 percent of the box and stays inside the margin.
- **H. Told apart.** Within each kind, every pair at 48 px differs in at least 8 percent of pixels. This is the check that would have caught the cables.
- **I. The small size reads.** At 24 px, on each of the four grounds, at least 30 percent of the painted pixels are 3:1 against the ground.

The build (`SITE_DIR`), in both builds:

- **J.** On the Shop, Your items and the Trading Post, every card's drawing is a portrait from the generated file, hidden from a screen reader with the item's name beside it, never focusable, with no id twice on a page.

`release-check` runs it for a change under `art/shop/`, `lib/og/shop-art.js` or the three pages. `theme-grid`, `no-cut`, `screen-reader`, `calm`, `depot`, `keyboards`, `quarters-items` and `depot-fit` keep their jobs.

## 9. Releases, in order

Each release takes the next free number when it is built. Each kind comes to the owner as a design page first (`art/STANDARD.md`, section 9: every piece at 24, 48, 96 and 192 px in both themes, beside today's), and is wired in only after the owner's answer. These follow the Shop's own release in `plans/back-to-2d.md`; none depends on the quarters page.

| Release | What a visitor sees | Work |
|---|---|---|
| **A. Keyboards** | Every keyboard part shows the part. Boards have depth. | The standard's new section, the kit (`art/shop/kit.mjs`), the generator, the gate with its list, and 49 portraits. Cards on the Keyboards shelves switch to portraits. Gates: shop-art, keyboards, depot, theme-grid, no-cut, screen-reader, calm, voice, changelog. |
| **B. Gear** | Hats, glasses, neck and back gear are shown as things; the picture beside the shelves shows them worn. | 56 portraits, by hand. The card takes the portrait; trying on is unchanged. Adds depot-fit. |
| **C. Flags, looks, bandanas and frames** | 258 flags on one pole, 21 folded bandanas, 16 rings, 12 looks. | Four templates and their data. Adds flags. |
| **D. The picture and typing** | Nameplates, cursors, effects and backgrounds fill their cards. Supply crates loses its cut letters. | Four templates, 51 portraits. Adds results-card for effects. |
| **E. Quarters** | Rugs seen whole, walls as chips, houses as things, furniture in the family's line with no white edge. | 130 portraits, most of them re-inked. Adds quarters-items, pets. |
| **F. Small marks and the worn drawings** | A 24 px mark beside each purchase in the Pay book and each trade; worn gear in the same line. | The 24 px drawings into the lists; the worn drawings re-inked under depot-fit. The to-do list is empty and is deleted. |

## 10. Decisions for the owner

Each has a recommendation and its reason.

1. **A card shows the item alone, and the picture beside the shelves shows it worn.**
   Recommended: yes. Today the item is 1 to 10 percent of its card. The picture is already on the page and choosing a card already tries the item on.

2. **One outline for every item, the medal's (`#3A2E12`), and the same drawing in both themes, with a rim light on dark things in place of the white edge.**
   Recommended: yes. It is what makes the coin, the medal and the logbook one family, and the white edge makes furniture look like stickers on the dark theme.

3. **Looks.** Tattoos as flash cards. Beards, mustaches, sideburns and scars shown on a close view of the jaw or brow, since they are not things that can lie on a table.
   Recommended: that split. The other choice is every look on the close view, which is simpler and plainer.

4. **Kinds and styles of quarters are drawn as the house alone, with no landscape.**
   Recommended: yes. The house is what is sold; the landscape belongs to Your quarters, where it is seen whole.

5. **Country flags are made by rule:** one drawn pole and cloth, with each flag's existing art laid on it.
   Recommended: yes. 249 flags drawn by hand would take longer than everything else together and would be no truer.

6. **Pets stay black and white,** as every character is; only their inner lines are thickened and their homes redrawn.
   Recommended: yes. It keeps them in the mascot's family. Color would need the owner to change the rule of November 28, 2026.

7. **Keyboards first.**
   Recommended: yes. Gear is the larger shelf, but the keyboard parts are the only cards that show the wrong thing.

8. **"Not on sale today".** The owner's word for the Shop is that it shows only what can be bought or earned. An item out of season is neither today.
   Recommended: show earned items in full color with how to earn them, and leave seasonal items off the shelf until their season, with one quiet line saying when the next ones arrive. This also ends the greyed drawings. It is a decision for the Shop's own plan; it is raised here because it changes what is drawn greyed.
