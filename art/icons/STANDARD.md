# The icon standard

For the family in the Keycap style. A draft until the owner approves the twelve masters. It adds to `art/STANDARD.md` and gives way to it.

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

- Each of 16, 20, and 24 has its own coordinates. The 48 keeps the bones of the 24 with a finer line and more in it.
- An icon is shown at the size it was drawn for, and at no other. 18 px goes to 20.
- A small drawing loses inner parts and never its outline: the cup loses its star at 16, the podium its 1, the list its third row.
- **Corrected by eye.** Round and pointed shapes run a little past square ones. A letter's crossbar is lighter than its stem. A shape with a tail or a flag is placed by its weight and not by its box.
- One closed path, in the color of the words beside it. No mask, no gradient, no id.

## The states

- At rest: the line and its foot.
- The page you are on, or a key held down: the cap filled, a thin gap above its foot. A list with no body of its own is cut out of a filled page.
- For someone who asks for more contrast: the filled form everywhere.
- In forced colors: the system's own colors, with nothing lost, since the shape carries it all.

## What is measured

`node art/icons/check-masters.mjs` fails on any of these, at 16, 20, and 24 px in both states:

- ink from 20 to 50 percent of the box at rest, and from 25 to 75 filled;
- the box centered within 7.5 percent;
- no line under 1 px and no gap under 0.8;
- filling an icon changes at least a fifth of its ink;
- at 16 px and blurred, any two icons differ in at least a tenth of the box;
- under 2,000 bytes a drawing.

These figures were set on the twelve masters. A measure finds a fault; it does not find beauty. The owner's eye decides that.

## How an icon joins the family

1. Write its row first: the place, what it is, and the one thing that names it.
2. Draw three versions at 24 px. Show them beside the icons that will stand next to them in the menu.
3. The owner chooses. Draw the choice at every size, in both states.
4. Measure it, then look at it at real size on both themes, on an ordinary screen and a sharp one.
5. Record it with the release that brought it. A drawing that changes keeps its name. A name that goes keeps an alias.
