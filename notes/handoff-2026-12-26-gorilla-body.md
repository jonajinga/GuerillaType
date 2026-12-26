# A body of one's own: where the work stands, December 26, 2026

The plan is `plans/gorilla-body.md`. The coordinating session relays the owner's words, gives release numbers, and alone joins a branch to the train. The owner's private page is "The gorilla's body boards"; its source is `art/gorilla-body/board.html`, built by `node art/gorilla-body/build.mjs <dir>/index.html`.

## The owner's words since the plan was written

- December 25: "I APPROVE ALL GORILLA BODY WORK AND PLANS."
- December 26, on the camp and on clothing: the whole character is wanted in the camp at the foot; and for clothing in the Shop, "Yes, make them world class, best in class, the sky's the limit." Nothing of clothing is built into the site until the owner has chosen from a board.

## Joined to the train

| Release | What |
|---|---|
| 968, 973 | Choose a build; shape, coat, stance |
| 979, 982 | Bodies stand whole in their frame; the body on You measured by the gear-room gate |
| 986 | The round head wears the body's coat; the body travels to the account service |
| 1022 | The body in Skyline Guard, Catch the Word, Punctuation Storm, Ciphers |
| 1036 | The body in Boss Battle's cheer and rest; Storm's key plate keeps off the character |
| 1047 | Other people stand whole: public profile, open duel, a duel's finish, gift, exchange, a live race's lobby (`social/body-stand.js`) |
| 1055 | With Keep the Fire's four friends: a room of a game with friends sends each seat's look (`{ t: "look", list }` before each `room` message) |
| 1065 | The two of an open duel stand by name (`standPair`); first load back under its ceiling (`ownBody` in `social/worn.js`) |

## Pushed, not yet joined

- `task/gorilla-body-10` (from the train's head after 1065): a friend's seat in a Boss raid stands in their own body and in what their picture wears (`figureFor` in `games/bout/battle.js`), and the figure gate accepts a game whose stage file reads the figure's size. Release "tba". Its gates passed but games-sharp on the plain build, which failed once on other games while helpers loaded the machine and was being run again alone when this was written.
- `task/gorilla-body-8` (holds branch 7): the side body's first step. `art/gorilla-body/side.mjs` stands upright and the orangutan carries its board; `lib/og/body-side.js` is the site's copy; `bodyFigureSvgWith` takes `rig` (the side drawing, handed in by the caller), `pose`, and `t`. Seated from the side draws with the real head, a coat, and worn things. No gate has been run on it, and nothing on the site calls it yet.
- `task/gorilla-clothing-1` (art only): the clothing board. Nine families, 42 pieces, four colors each, both views, each family in a file of its own under `art/gorilla-body/wear/`, with `wear/index.mjs` (the families, eight slots, the pairs that clash, `dress()`, one layer order) and `wear/shared.mjs`. The board is the private page "Clothing: the board". The helpers' brief and template are in the session's scratch folder and are not kept; `wear/shared.mjs` lists a garment's properties at its top. Workshop is the weakest family.

## Next, in the coordinating session's order

1. Its word, and then the owner's, on the clothing board: the families, whether Workshop is drawn again, the Wardrobe as a page of its own, the prices, and colors.
2. The camp at the foot: its session is making the change itself in `foot/mine.js`, from `11c18246f`, and will send its commit to read. Do not change `foot/`. It keeps the head's part names and `[data-part="head"]`, uses the body's own box and `points.feet`, and its own light.
3. What the clothing board still lacks: motion (cloth in the camp's wind, with a breath, a cheer), a held color on clothing, a waistcoat's own place under a jacket, the worn list passed to a garment's hooks in place of one family patching another's, the far ends of the sliders by eye for seven families, and straps for a pack on the site's own figure (`lib/og/body-figure.js` has its own `BACK`).
4. The rest of the side body: the frame for the side in `lib/og/figure.js` (ask its owner, the Keep the Fire session), then Tug of War, the race's lanes, a camp's own picture, and Keep the Fire's keeper. Tell the Keep the Fire session when side and back have the body.
5. Tug of War: a friend's seat in their own body, in `bout/pull.js` and `bout/tug-stage.js`, from the side; it waits for the side body. The word-games session holds nothing there.

## Who owns what

`lib/og/figure.js`, `games/fire.js`: the Keep the Fire session. `foot/`: the camp's session. `lib/og/look.js`, `look-figure.js`, `layers.js`, `dye.js`: the avatar session, which asks that each place that draws a person move to `drawLook`. `games/word`, `games/bout`: the word-games session. `games/scenery/flight.js`: the Skyline session. The race's road and lobby beyond the seat's row: the racing session. `/d/<code>` when a competition ends: the competing session, which uses `standBody`.

## Not measured

- The dark theme and a flag in the four real pages of release 1047.
- Any gate on the side rig, and its cost on a phone.
- Clothing at the far ends of the sliders by eye, in the remaining stances, and against the real head from the side.
- A real room with four people; the rooms gate holds two and a guest.

## Things that cost time, so that they are not met twice

- `cmd && git commit` stops silently when `cmd` fails: a syntax fault in a gate file once left two files uncommitted while the gates ran on them. Read `git status` before a push.
- `pgrep -f name` in a waiting loop matches the loop's own command line; write the pattern as `nam[e]`.
- `calm` with accounts on runs past release-check's fifteen minutes; run it by hand with `--only=` for the pages touched.
- A gate that runs a page's module outside a browser cannot load `og/` files, which exist only in a build: load such modules in a page only.
- Chain the three checks before a push with `&&`, so that a failure stops the push: a branch was pushed once with public-clean failing.
- public-clean holds some plain words as a business's name. A band of color on a garment is called piping in the clothing files for that reason.
- Four helpers on a four-core machine make timing gates fail: games-sharp, games-words, and the key-to-paint lines. Run those alone when the helpers are quiet.
- A helper on a smaller model signs its commits with its own attribution line, not this session's.
