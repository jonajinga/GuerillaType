# The world around the quarters

Started December 8, 2026. The working name is "the world" until the owner picks one (see Open questions).

## What the owner asked for

On December 8, 2026 the owner asked for:

- a faster way to grow the quarters, so each new kind or building is mostly drawing;
- the Supply Depot, the Cache, and the Trading Post moved off their static pages and into places in one world that surrounds a person's quarters;
- Missions as a place inside a headquarters building that can grow;
- free placement in place of the dots: a person puts things, within reason, where they like, and walks about freely, as in the cozy life games where you arrange your own house and shop on foot.

The owner's answers the same day:

- Saved rooms need not carry over. Where things sit may start fresh. (What a person owns is not touched; only where it sits.)
- The limit on things in a room should be raised or made a non-issue.
- The Trading Post stands in the world in both builds. Without accounts it is closed, and a sign says why.
- No separate plain list pages for each place.
- Free walking now, not press-to-walk.
- Order: whatever is best.

## The foundation: a grid

Every room, yard, deck, shop floor, and street is a grid of squares. Each drawing says which squares are floor, which wall edges take things, and which are blocked. A thing has a footprint of squares and a facing. It stands wherever its squares are free; a rug lies under other things, and a picture hangs anywhere along a wall.

One data contract serves the quarters, the world, and every building in it. A new kind or building is a drawing plus its grid; no code is written for it. `npm run quarters-quick` checks one kind or building in seconds: the grid matches the drawing, every door connects, nothing is drawn off the floor, and the shape count fits.

## The limit on things

The 1,600-shape ceiling exists because the browser redraws every shape of an SVG when anything in it changes. It is removed as a limit on things by drawing differently:

1. Each thing is drawn once, at the current zoom, into a small picture, and the pictures are laid on a canvas. A canvas costs the same to show whether it holds twenty things or two hundred.
2. The floor, walls, and things that are not moving are drawn once to a still layer. Only the gorilla and the thing being carried are redrawn each frame.
3. Only what is on the screen is drawn.
4. A thing used twice is drawn once and reused.

With these, the count of things is limited only by the floor: a thing needs free squares. `quarters-perf` keeps its time ceilings (500 ms to draw, no slow frames while walking) and measures a full room in place of a shape count.

## Moving about

The gorilla walks freely: arrow keys or WASD on a keyboard, a press-and-hold or tap-to-walk on a touch screen. It walks on floor squares, goes around what blocks it, and enters a building through its door. Walking is a world of its own, so the typing keys there move the gorilla and nothing else; Escape leaves. Anyone who asks for reduced motion moves square by square with no gliding.

A place's name shows, and is announced, when the gorilla stands at its door or beside a thing. Enter or a tap opens it.

## Placing things

In your own quarters, press E (or the Arrange button) beside a thing to pick it up. Walk to carry it, R turns it, Enter sets it down where its squares are free. A thing from the Cache is taken out the same way. The squares where it would land show green or red before it is set down.

## The places

- **Your quarters** stand in the middle.
- **The Supply Depot** is a shop you walk into. Its stock stands on shelves and tables; walk up to a thing to see its name and price, and buy it with GuerillaCoin.
- **The Cache** is a storeroom beside your quarters, holding everything you own that is not placed.
- **The Trading Post** is a market stall. Signed in, it trades. Signed out, it says to sign in. In the build without accounts it is closed, and its sign says trading needs an account, which this site does not offer.
- **Headquarters** holds the mission board in a briefing room, a wall of ranks and insignia, and room for more, such as a map room for challenges.

The old pages for these places stay at their addresses and lead into the world, so links keep working.

## Phases

| Phase | What | Rough time |
|---|---|---|
| 1 | The grid contract, the canvas renderer, and `quarters-quick`, proved on one room | 3 to 4 days |
| 2 | Walking and free placement in the quarters, with saving, sync, profile, and visits | 3 to 4 days |
| 3 | The world outside the quarters: streets, paths, and the doors of each place | 2 to 3 days |
| 4 | The Supply Depot as a shop | 2 to 3 days |
| 5 | Headquarters, the Cache, and the Trading Post | 3 to 4 days |
| 6 | The remaining kinds' outsides on the grid | 1 to 2 days |

Releases ship along the way. The canvas comes first because every later phase rests on it and it decides the limit.

## Open questions

- The world's name. The owner suggested GuerillaTown and Guerilla Central.
