# The icon standard

For the family in the Keycap style. The owner approved the twelve masters on December 22, 2026. It adds to `art/STANDARD.md` and gives way to it.

## The idea

1. **An icon is a picture of the place, drawn from this site's world:** keys, type, and field gear. A common sign (search, close, check) keeps the shape everyone knows.
2. **One place, one drawing.** Two places never share one. A part may be shared on purpose: the ring on the Missions map is the ring on Today's leaf.
3. **Never the only cue.** The label stays beside it, or its name is there for a screen reader and on hover.
4. **Plainer than what is earned.** Ink alone, no brass and no color. A ribbon, a rank, or a medal is always the richer picture.

## The drawing

| | 16 px | 20 px | 24 px | 48 px |
|---|---|---|---|---|
| Line | 1.5 | 1.5 | 1.5 | 2.4 |
| Foot, the heavy front edge | 2.25 | 2.5 | 2.75 | 5.2 |
| Gap where one thing passes another | 1 | 1.05 | 1.1 | 2.2 |

- The twelve masters have their own coordinates at 16, 20, and 24. The rest are written once and drawn at each size by a pen that keeps the line, the foot, and the gaps at the weights above, thickens thin parts, and drops small ones. Where that is not enough, the icon says what it does at that size. The 48 keeps the bones of the 24 with a finer line and more in it.
- An icon is shown at the size it was drawn for, and at no other. 18 px goes to 20.
- A small drawing loses inner parts and never its outline: the cup loses its star at 16, the podium its 1, the list its third row.
- **Corrected by eye.** Round and pointed shapes run a little past square ones. A letter's crossbar is lighter than its stem. A shape with a tail or a flag is placed by its weight and not by its box.
- One closed path, in the color of the words beside it. No mask, no gradient, no id.

## The states

- At rest: the line and its foot.
- The page you are on, or a key held down: the cap filled, a thin gap above its foot. A thing with no body of its own, such as a list or the sign for pi, is cut out of a filled page.
- For someone who asks for more contrast: every line thicker. The filled form was the first plan, and it stays the sign of the page you are on.
- In forced colors: the system's own colors, with nothing lost, since the shape carries it all.

## How the site carries it

`shorten.mjs` writes `site.json`, the same drawings in fewer characters, and `scripts/gen-icons.mjs` writes from it the files and the scripts' paths. Most of the site shows the 20 px drawing. The bar at the bottom of a phone shows the 24. A template asks for a sign by its name and for a place by its address (`lib/icon-family.js`). `npm run icons` checks all of it.

## What is measured

`node art/icons/check-masters.mjs` holds the twelve masters, and `check-family.mjs` holds every icon, at 16, 20, and 24 px. A figure in brackets is the masters' own, stricter one.

- No line under 1 px, and no gap under 0.7 (0.8).
- Under 3,000 bytes a drawing (2,000).
- No two icons are one drawing, and no address has two.

The places, which stand in menus, are held to more:

- ink from 15 to 52 percent of the box at rest (20 to 50), and from 22 to 78 filled (25 to 75);
- the box centered within 8.5 percent (7.5);
- filling an icon changes at least 15 percent of its ink at 20 and 24 px (20);
- at 16 px and blurred, any two places differ in at least 6 percent of the box (10).

The family's figures are looser because it holds open shapes, such as a number sign or a sun, that the twelve do not. They were set while the family was drawn. A measure finds a fault; it does not find beauty. The owner's eye decides that.

## How an icon joins the family

1. Write its row first: the place, what it is, and the one thing that names it.
2. Draw three versions at 24 px. Show them beside the icons that will stand next to them in the menu.
3. The owner chooses. Draw the choice at every size, in both states.
4. Measure it, then look at it at real size on both themes, on an ordinary screen and a sharp one.
5. Record it with the release that brought it. A drawing that changes keeps its name. A name that goes keeps an alias.
