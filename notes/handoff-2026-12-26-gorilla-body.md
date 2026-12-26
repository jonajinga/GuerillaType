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

## Pushed, not yet joined

- `task/gorilla-body-7`: a room of a game with friends sends each seat's look (`{ t: "look", list }` before each `room` message; `play/seats.ts`, `play/room.ts`, `play/routes.ts`, `together/messages.js`, `together/net-room.js`). The privacy page's words are the coordinating session's. It joins with Keep the Fire's four friends, whose session draws from it and is rebasing onto it.
- `task/gorilla-body-8` (holds branch 7): the side body's first step. `art/gorilla-body/side.mjs` stands upright and the orangutan carries its board; `lib/og/body-side.js` is the site's copy; `bodyFigureSvgWith` takes `rig` (the side drawing, handed in by the caller), `pose`, and `t`. Seated from the side draws with the real head, a coat, and worn things. No gate has been run on it, and nothing on the site calls it yet.
- `task/gorilla-clothing-1` (art only): six garments with a real cut, front (`WEAR3` in `rig.mjs`, with a new `leg` hook) and side (`WEAR_SIDE` in `side.mjs`, with `far` and `leg` hooks). A first look is on a private page of its own, "Clothing, a first look". The waistcoat is the weakest.

## Next, in the coordinating session's order

1. Its answers on two questions: whether the six garments are at the level wanted before the whole clothing board; and whether the reader's own body should stand beside the maker's on an open duel's page.
2. The camp at the foot: the camp's session has the call and four questions (what its breathing and blink take hold of, one box or the body's own, its light, and who edits `foot/mine.js`).
3. The clothing board, nine parts, as the coordinating session listed them: thirty to forty pieces in families, colors, fit proved on every kind and build and at the sliders' ends, layers, motion, the Shop, prices in coins, a child's place, bytes and time.
4. The rest of the side body: the frame for the side in `lib/og/figure.js` (ask its owner, the Keep the Fire session), then Tug of War, the race's lanes, a camp's own picture, and Keep the Fire's keeper. Tell the Keep the Fire session when side and back have the body.
5. Boss raid and Tug of War: a friend's seat in their own body, one change in `figureFor` in `games/bout/battle.js`; the word-games session was asked who makes it.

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
